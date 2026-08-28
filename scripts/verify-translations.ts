import fs from 'fs';
import path from 'path';
import { svContent } from '../src/content/sv';
import { arContent } from '../src/content/ar';
import { soContent } from '../src/content/so';
import { faContent } from '../src/content/fa';
import { kuContent } from '../src/content/ku';
import { plContent } from '../src/content/pl';
import { fiContent } from '../src/content/fi';
import { ContentDictionary } from '../src/content/types';

interface ExtractedTranslation {
  mainQuestions: string[];
  followUpQuestions: string[];
  completionMessage: string;
}

const LANG_MAPPING: Array<{
  code: string;
  name: string;
  headerMatch: string;
  content: ContentDictionary;
}> = [
  { code: 'sv', name: 'Swedish (Svenska)', headerMatch: '## Svenska', content: svContent },
  { code: 'ar', name: 'Arabic (العربية)', headerMatch: '## العربية', content: arContent },
  { code: 'so', name: 'Somali (Soomaali)', headerMatch: '## Soomaali', content: soContent },
  { code: 'fa', name: 'Persian/Dari (فارسی)', headerMatch: '## فارسی', content: faContent },
  { code: 'ku', name: 'Kurdish (کوردی)', headerMatch: '## کوردی', content: kuContent },
  { code: 'pl', name: 'Polish (Polski)', headerMatch: '## Polski', content: plContent },
  { code: 'fi', name: 'Finnish (Suomi)', headerMatch: '## Suomi', content: fiContent },
];

function parseReferenceMarkdown(filePath: string): Record<string, ExtractedTranslation> {
  const content = fs.readFileSync(filePath, 'utf-8');
  const lines = content.split('\n');

  const result: Record<string, ExtractedTranslation> = {};

  let currentLangCode: string | null = null;
  let currentSection: 'main' | 'followup' | 'completion' | null = null;

  for (let i = 0; i < lines.length; i++) {
    const line = lines[i].trim();

    // Check for language section header
    const langConfig = LANG_MAPPING.find((l) => line.startsWith(l.headerMatch));
    if (langConfig) {
      currentLangCode = langConfig.code;
      result[currentLangCode] = {
        mainQuestions: [],
        followUpQuestions: [],
        completionMessage: '',
      };
      currentSection = null;
      continue;
    }

    if (!currentLangCode) continue;

    // Detect subsection header
    if (line.includes('**Main Questions**')) {
      currentSection = 'main';
      continue;
    }
    if (line.includes('**Follow-up Questions**')) {
      currentSection = 'followup';
      continue;
    }
    if (line.includes('**Completion Message**')) {
      currentSection = 'completion';
      continue;
    }

    // Process line according to section
    if (line && currentSection === 'main') {
      const match = line.match(/^\d+\.\s*(.+)$/);
      if (match) {
        result[currentLangCode].mainQuestions.push(match[1].trim());
      }
    } else if (line && currentSection === 'followup') {
      const match = line.match(/^\d+\.\s*(.+)$/);
      if (match) {
        result[currentLangCode].followUpQuestions.push(match[1].trim());
      }
    } else if (line && currentSection === 'completion') {
      if (line !== '---' && !line.startsWith('##')) {
        if (!result[currentLangCode].completionMessage) {
          result[currentLangCode].completionMessage = line;
        }
      }
    }
  }

  return result;
}

function verifyTranslations() {
  const refPath = path.resolve(process.cwd(), 'docs/Nexor_Interview_Translations_Reference.md');
  const referenceData = parseReferenceMarkdown(refPath);

  console.log('================================================================');
  console.log('TRANSLATION VERIFICATION REPORT');
  console.log('Checking 7 non-English languages against docs/Nexor_Interview_Translations_Reference.md');
  console.log('================================================================\n');

  let totalMismatches = 0;

  for (const lang of LANG_MAPPING) {
    console.log(`--- LANGUAGE: ${lang.name} (${lang.code.toUpperCase()}) ---`);

    const ref = referenceData[lang.code];
    if (!ref) {
      console.log(`ERROR: Could not parse reference section for ${lang.name}\n`);
      totalMismatches++;
      continue;
    }

    const actualContent = lang.content;
    const mismatches: string[] = [];

    // 1. Main questions check
    if (ref.mainQuestions.length !== actualContent.questions.length) {
      mismatches.push(`Main Questions count mismatch: ref has ${ref.mainQuestions.length}, actual has ${actualContent.questions.length}`);
    } else {
      for (let i = 0; i < ref.mainQuestions.length; i++) {
        const refText = ref.mainQuestions[i];
        const actualText = actualContent.questions[i].text;
        if (refText !== actualText) {
          mismatches.push(`Main Question ${i + 1} Mismatch:\n  REF:    "${refText}"\n  ACTUAL: "${actualText}"`);
        }
      }
    }

    // 2. Follow-up questions check
    if (ref.followUpQuestions.length !== actualContent.followUpQuestions.length) {
      mismatches.push(`Follow-up Questions count mismatch: ref has ${ref.followUpQuestions.length}, actual has ${actualContent.followUpQuestions.length}`);
    } else {
      for (let i = 0; i < ref.followUpQuestions.length; i++) {
        const refText = ref.followUpQuestions[i];
        const actualText = actualContent.followUpQuestions[i];
        if (refText !== actualText) {
          mismatches.push(`Follow-up Question ${i + 1} Mismatch:\n  REF:    "${refText}"\n  ACTUAL: "${actualText}"`);
        }
      }
    }

    // 3. Completion message check
    const refComp = ref.completionMessage;
    const actualComp = actualContent.completion.message;
    if (refComp !== actualComp) {
      mismatches.push(`Completion Message Mismatch:\n  REF:    "${refComp}"\n  ACTUAL: "${actualComp}"`);
    }

    if (mismatches.length === 0) {
      console.log('ALL MATCH\n');
    } else {
      totalMismatches += mismatches.length;
      console.log(`MISMATCHES FOUND (${mismatches.length}):`);
      mismatches.forEach((m) => console.log(`  - ${m}`));
      console.log('');
    }
  }

  console.log('================================================================');
  if (totalMismatches === 0) {
    console.log('VERIFICATION SUCCESSFUL: ALL 7 LANGUAGES MATCH VERBATIM!');
  } else {
    console.log(`VERIFICATION FAILED: Found ${totalMismatches} total mismatches.`);
  }
  console.log('================================================================');
}

verifyTranslations();
