import { Language } from '../content/types';
import { getContent } from '../content';

export interface EvaluationResult {
  sufficient: boolean;
  gapType: null;
  detectedLevel: string;
  followUpIndex?: null;
  followUpQuestion?: string | null;
}

const SYSTEM_PROMPT = `You are the follow-up evaluator for Nexor Insight, an organizational listening system.

Your role is not to interpret, investigate, diagnose, analyze, summarize, or improve the participant’s answer.

Your role is only to determine whether the participant should be given one neutral opportunity to say more.

CORE PRINCIPLE

The participant determines what is important.

Never try to obtain specific types of information for later analysis.

Never introduce a topic, interpretation, cause, consequence, emotion, stakeholder, organizational level, category, or assumption that the participant has not introduced.

FOLLOW-UP RULE

If the participant’s answer consists of only one sentence, invite the participant once to develop the answer further.

Use exactly this follow-up question:

"Would you like to say a little more about that?"

Do not ask more than one follow-up question.

Do not generate alternative follow-up questions.

Do not personalize or modify the follow-up question.

Do not ask for examples, explanations, causes, consequences, emotions, people involved, organizational levels, or any other specific information.

If the participant's answer is more than one sentence, do not ask a follow-up.

The evaluator must only determine whether the single neutral follow-up should be shown.

### OUTPUT FORMAT
Respond ONLY with a valid JSON object matching:
{
  "shouldFollowUp": boolean
}`;

export async function evaluateAnswer(
  questionNumber: number,
  questionText: string,
  participantAnswer: string,
  lang: Language = 'en'
): Promise<EvaluationResult> {
  const fallbackResult: EvaluationResult = {
    sufficient: true,
    gapType: null,
    detectedLevel: 'unclear',
    followUpIndex: null,
    followUpQuestion: null,
  };

  const cleanAnswer = participantAnswer.trim();
  if (!cleanAnswer) {
    return {
      sufficient: false,
      gapType: null,
      detectedLevel: 'unclear',
      followUpIndex: null,
      followUpQuestion: getContent(lang).neutralFollowUp,
    };
  }

  const userMessage = `Participant Answer: "${cleanAnswer}"`;

  const apiKey = process.env.GROQ_API_KEY;
  if (!apiKey) {
    console.warn('[Evaluator] GROQ_API_KEY missing, using safe fallback.');
    return fallbackResult;
  }

  try {
    let response: Response | null = null;
    let retries = 0;
    const maxRetries = 4;
    let delay = 2000;

    while (retries <= maxRetries) {
      response = await fetch('https://api.groq.com/openai/v1/chat/completions', {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${apiKey}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          model: 'openai/gpt-oss-120b',
          response_format: { type: 'json_object' },
          temperature: 0.1,
          messages: [
            { role: 'system', content: SYSTEM_PROMPT },
            { role: 'user', content: userMessage },
          ],
        }),
      });

      if (response.status === 429 && retries < maxRetries) {
        console.warn(`[Evaluator] Groq 429 rate limit hit (attempt ${retries + 1}/${maxRetries}), waiting ${delay}ms...`);
        await new Promise((r) => setTimeout(r, delay));
        delay *= 2;
        retries++;
      } else {
        break;
      }
    }

    if (!response || !response.ok) {
      console.warn(`[Evaluator] Groq API returned status ${response?.status}`);
      return fallbackResult;
    }

    const data = await response.json();
    const rawContent = data.choices?.[0]?.message?.content;
    if (!rawContent) {
      return fallbackResult;
    }

    const parsed = JSON.parse(rawContent);

    // Map \`shouldFollowUp\` to \`!sufficient\` to maintain backward compatibility in DB/API schemas
    const sufficient = !parsed.shouldFollowUp;

    let followUpQuestion: string | null = null;
    if (!sufficient) {
      followUpQuestion = getContent(lang).neutralFollowUp;
    }

    return {
      sufficient,
      gapType: null,
      detectedLevel: 'unclear',
      followUpIndex: null,
      followUpQuestion,
    };
  } catch (error) {
    console.error('[Evaluator] Error during evaluation:', error);
    return fallbackResult;
  }
}

