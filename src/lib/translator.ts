import { ContentDictionary } from '../content/types';
import { enContent } from '../content/en';

export interface TranslationResponse {
  content: ContentDictionary;
  supported: boolean;
  notice?: string;
}

const LANGUAGE_NAME_TO_DEEPL_CODE: Record<string, string> = {
  german: 'DE', deutsch: 'DE', de: 'DE',
  portuguese: 'PT-PT', portuguese_pt: 'PT-PT', portuguese_br: 'PT-BR', português: 'PT-PT', pt: 'PT-PT',
  french: 'FR', français: 'FR', fr: 'FR',
  spanish: 'ES', español: 'ES', es: 'ES',
  italian: 'IT', italiano: 'IT', it: 'IT',
  dutch: 'NL', nederlands: 'NL', nl: 'NL',
  polish: 'PL', polski: 'PL', pl: 'PL',
  russian: 'RU', русский: 'RU', ru: 'RU',
  japanese: 'JA', 日本語: 'JA', ja: 'JA',
  chinese: 'ZH', 中文: 'ZH', zh: 'ZH',
  turkish: 'TR', türkçe: 'TR', tr: 'TR',
  ukrainian: 'UK', українська: 'UK', uk: 'UK',
  czech: 'CS', čeština: 'CS', cs: 'CS',
  danish: 'DA', dansk: 'DA', da: 'DA',
  greek: 'EL', ελληνικά: 'EL', el: 'EL',
  hungarian: 'HU', magyar: 'HU', hu: 'HU',
  indonesian: 'ID', bahasa: 'ID', id: 'ID',
  romanian: 'RO', română: 'RO', ro: 'RO',
  slovak: 'SK', slovenčina: 'SK', sk: 'SK',
  slovenian: 'SL', slovenščina: 'SL', sl: 'SL',
  swedish: 'SV', svenska: 'SV', sv: 'SV',
  finnish: 'FI', suomi: 'FI', fi: 'FI',
  korean: 'KO', 한국어: 'KO', ko: 'KO',
  norwegian: 'NB', norsk: 'NB', nb: 'NB', no: 'NB',
  bulgarian: 'BG', български: 'BG', bg: 'BG',
  estonian: 'ET', eesti: 'ET', et: 'ET',
  latvian: 'LV', latviešu: 'LV', lv: 'LV',
  lithuanian: 'LT', lietuvių: 'LT', lt: 'LT',
};

function resolveTargetLangCode(input: string): string | null {
  if (!input) return null;
  const clean = input.trim().toLowerCase();

  if (LANGUAGE_NAME_TO_DEEPL_CODE[clean]) {
    return LANGUAGE_NAME_TO_DEEPL_CODE[clean];
  }

  // If input is 2 uppercase or lowercase characters e.g. "de", "fr", "pt"
  if (/^[a-zA-Z]{2}$/.test(clean)) {
    return clean.toUpperCase();
  }

  return null;
}

/**
 * DeepL Free Tier Translation Service for Tier 2 Languages
 * Endpoint: https://api-free.deepl.com/v2/translate
 * Auth Header: Authorization: DeepL-Auth-Key {key}
 */
export async function getTranslatedContent(languageInput: string): Promise<TranslationResponse> {
  // TODO: cache this result in Supabase once backend storage is wired up.

  const unsupportedFallback: TranslationResponse = {
    content: enContent,
    supported: false,
    notice: "This language isn't fully supported yet — continuing in English",
  };

  if (!languageInput || !languageInput.trim()) {
    return unsupportedFallback;
  }

  const apiKey = process.env.DEEPL_API_KEY;
  if (!apiKey) {
    console.warn('[DeepL Translator] DEEPL_API_KEY missing.');
    return unsupportedFallback;
  }

  const targetLang = resolveTargetLangCode(languageInput);
  if (!targetLang) {
    console.warn(`[DeepL Translator] Could not resolve language code for "${languageInput}".`);
    return unsupportedFallback;
  }

  const textsToTranslate: string[] = [
    ...enContent.questions.map((q) => q.text),
    ...enContent.followUpQuestions,
    enContent.completion.message,
  ];

  try {
    const response = await fetch('https://api-free.deepl.com/v2/translate', {
      method: 'POST',
      headers: {
        'Authorization': `DeepL-Auth-Key ${apiKey}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        text: textsToTranslate,
        target_lang: targetLang,
      }),
    });

    if (!response.ok) {
      console.warn(`[DeepL Translator] API returned status ${response.status} for target_lang ${targetLang}`);
      return unsupportedFallback;
    }

    const data = await response.json();
    const translations: Array<{ text: string }> = data.translations;

    if (!translations || translations.length !== textsToTranslate.length) {
      console.warn('[DeepL Translator] Unexpected API response format.');
      return unsupportedFallback;
    }

    const translatedStrings = translations.map((t) => t.text);

    const translatedQuestions = enContent.questions.map((q, idx) => ({
      ...q,
      text: translatedStrings[idx],
    }));

    const translatedFollowUps = translatedStrings.slice(8, 14);
    const translatedCompletionMessage = translatedStrings[14];

    return {
      content: {
        ...enContent,
        completion: {
          ...enContent.completion,
          message: translatedCompletionMessage,
        },
        questions: translatedQuestions,
        followUpQuestions: translatedFollowUps,
      },
      supported: true,
    };
  } catch (error) {
    console.error('[DeepL Translator] Request error:', error);
    return unsupportedFallback;
  }
}
