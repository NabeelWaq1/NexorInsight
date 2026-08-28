import { Language } from '../content/types';
import { getContent } from '../content';

export type GapType =
  | 'MISSING_EXAMPLE'
  | 'MISSING_DAILY_IMPACT'
  | 'MISSING_CONSEQUENCES'
  | 'MISSING_STAKEHOLDERS'
  | 'MISSING_LEVEL'
  | 'MISSING_CLARITY'
  | null;

export type DetectedLevel =
  | 'individual'
  | 'team'
  | 'leadership'
  | 'system'
  | 'unclear';

export interface EvaluationResult {
  sufficient: boolean;
  gapType: GapType;
  detectedLevel: DetectedLevel;
  followUpIndex?: number | null;
  followUpQuestion?: string | null;
}

export const FOLLOW_UP_MAPPING: Record<
  NonNullable<GapType>,
  { index: number; en: string; sv: string }
> = {
  MISSING_EXAMPLE: {
    index: 0,
    en: 'Can you give a concrete example of when this becomes visible?',
    sv: 'Kan du ge ett konkret exempel på när detta blir synligt?',
  },
  MISSING_DAILY_IMPACT: {
    index: 1,
    en: 'How does this affect everyday work?',
    sv: 'Hur påverkar detta det dagliga arbetet?',
  },
  MISSING_CONSEQUENCES: {
    index: 2,
    en: 'What consequences does this have for collaboration, trust, or decision-making?',
    sv: 'Vilka konsekvenser får detta för samarbete, tillit eller beslutsfattande?',
  },
  MISSING_STAKEHOLDERS: {
    index: 3,
    en: 'Who or what is most affected by this?',
    sv: 'Vem eller vad påverkas mest av detta?',
  },
  MISSING_CLARITY: {
    index: 4,
    en: 'What would someone need to understand in order to see this more clearly?',
    sv: 'Vad skulle någon behöva förstå för att se detta tydligare?',
  },
  MISSING_LEVEL: {
    index: 5,
    en: 'Is this mainly an individual, team, leadership, or system-level pattern?',
    sv: 'Är detta främst ett mönster på individ-, team-, ledarskaps- eller systemnivå?',
  },
};

export const QUESTION_RUBRICS: Record<number, { id: string; rubric: string }> = {
  1: {
    id: 'Q1',
    rubric:
      'Sufficient if it names a specific situation/project/task and conveys why it felt satisfying (role, outcome, recognition).',
  },
  2: {
    id: 'Q2',
    rubric:
      'Sufficient if it names a specific work situation where planning matters and implies what happens without it or why it matters there.',
  },
  3: {
    id: 'Q3',
    rubric:
      'Sufficient if it names a specific recurring situation and indicates an effect (delay, rework, tension).',
  },
  4: {
    id: 'Q4',
    rubric:
      'Sufficient if it names when/why disengagement happens and connects it to a cause.',
  },
  5: {
    id: 'Q5',
    rubric:
      'Sufficient if it names a specific blocking situation and states what it costs (time, quality, motivation).',
  },
  6: {
    id: 'Q6',
    rubric:
      'Sufficient if it names a specific situation where they added value and what made that contribution meaningful.',
  },
  7: {
    id: 'Q7',
    rubric:
      'Sufficient if it names a specific concern and explains why it\'s a live concern, not just general anxiety.',
  },
  8: {
    id: 'Q8',
    rubric:
      'Sufficient if it names a specific recurring source of joy tied to something concrete, not only a mood description.',
  },
};

const SYSTEM_PROMPT = `You are an expert qualitative research methodology assistant evaluating participant interview responses.
Your single job is to evaluate whether an answer is sufficient according to the Question Rubric and diagnose missing details using the GAP DIAGNOSIS DECISION ORDER.

### GAP DIAGNOSIS DECISION ORDER
Evaluate the participant answer by checking these steps in this EXACT order. Stop at the FIRST step that applies:

1. MISSING_EXAMPLE: Names ZERO specific situation, instance, project, task, or event.
2. MISSING_DAILY_IMPACT: Names a situation, but describes NO concrete day-to-day operational effect or daily work routine impact.
3. MISSING_CONSEQUENCES: Describes a daily effect, but includes NO broader impact on collaboration, organizational trust, morale, or decision-making.
4. MISSING_STAKEHOLDERS: Describes situation, daily impact, and broader consequences, but leaves it UNCLEAR who or what is affected (no specific roles, teams, departments, or systems named).
5. MISSING_LEVEL: Describes situation, daily impact, consequences, and affected parties, but gives NO signal of organizational scope (whether this is an individual, team, leadership, or system-level pattern).
6. MISSING_CLARITY: Fallback only — touches on elements above but is too abstract, vague, or ambiguous to picture clearly.

RULES:
- If any step 1-6 applies: set "sufficient": false, and set "gapType" to that exact step label ("MISSING_EXAMPLE" | "MISSING_DAILY_IMPACT" | "MISSING_CONSEQUENCES" | "MISSING_STAKEHOLDERS" | "MISSING_LEVEL" | "MISSING_CLARITY").
- NONSENSICAL / OFF-TOPIC RULE: If the answer is gibberish, spam, entirely unrelated to the question, or does not meaningfully attempt to address it, classify as sufficient: false, gapType: MISSING_EXAMPLE — do not attempt to force it into any more specific gap category.
- If NONE of steps 1-6 apply (meaning the answer satisfies the rubric with situation, daily impact, consequences, stakeholders, and clear scope): set "sufficient": true and "gapType": null.
- CRITICAL RULE: If an answer already satisfies its question's rubric and provides concrete context, it MUST be "sufficient": true, "gapType": null — even if not maximally detailed. Never flag an answer insufficient just because more detail is theoretically possible.

DETECTED LEVEL GUIDANCE:
Classify "detectedLevel" for EVERY answer regardless of sufficiency:
- "individual": personal experience or single person's role/feelings.
- "team": involves a specific working group, department, or peer unit.
- "leadership": concerns management, executive decision-makers, or supervisors specifically.
- "system": reflects structural, cross-cutting organizational patterns, processes, or culture.
- "unclear": only if genuinely no scope signal exists in the answer.

### FEW-SHOT EXAMPLES

Example 1 (SUFFICIENT):
Question Rubric: Q1 — Sufficient if it names a specific situation/project/task and conveys why it felt satisfying (role, outcome, recognition).
Participant Answer: "I felt satisfied when leading the Q3 cloud migration for the payments team. Completing it on time gave us high reliability, restored collaboration across squads, and brought praise from engineering leadership."
JSON Response:
{
  "sufficient": true,
  "gapType": null,
  "detectedLevel": "team"
}

Example 2 (MISSING_EXAMPLE):
Question Rubric: Q1 — Sufficient if it names a specific situation/project/task and conveys why it felt satisfying (role, outcome, recognition).
Participant Answer: "I love when things go well at work and everyone is happy."
JSON Response:
{
  "sufficient": false,
  "gapType": "MISSING_EXAMPLE",
  "detectedLevel": "unclear"
}

Example 3 (MISSING_DAILY_IMPACT):
Question Rubric: Q2 — Sufficient if it names a specific work situation where planning matters and implies what happens without it or why it matters there.
Participant Answer: "Planning is super important during our quarterly department software launches."
JSON Response:
{
  "sufficient": false,
  "gapType": "MISSING_DAILY_IMPACT",
  "detectedLevel": "team"
}

Example 4 (MISSING_CONSEQUENCES):
Question Rubric: Q3 — Sufficient if it names a specific recurring situation and indicates an effect (delay, rework, tension).
Participant Answer: "I get frustrated during sprint planning because requirements change daily, which forces developers to rewrite ticket specs every morning."
JSON Response:
{
  "sufficient": false,
  "gapType": "MISSING_CONSEQUENCES",
  "detectedLevel": "team"
}

Example 5 (MISSING_STAKEHOLDERS):
Question Rubric: Q5 — Sufficient if it names a specific blocking situation and states what it costs (time, quality, motivation).
Participant Answer: "Deployment approvals stall for days, causing missed shipping deadlines, severe project friction, and broken trust."
JSON Response:
{
  "sufficient": false,
  "gapType": "MISSING_STAKEHOLDERS",
  "detectedLevel": "system"
}

Example 6 (MISSING_LEVEL):
Question Rubric: Q6 — Sufficient if it names a specific situation where they added value and what made that contribution meaningful.
Participant Answer: "During the database outage, restoring master nodes prevented data corruption, saved $50,000 in SLA penalties, and protected client trust."
JSON Response:
{
  "sufficient": false,
  "gapType": "MISSING_LEVEL",
  "detectedLevel": "unclear"
}

Example 7 (MISSING_CLARITY):
Question Rubric: Q4 — Sufficient if it names when/why disengagement happens and connects it to a cause.
Participant Answer: "Sometimes things just feel like a vague alignment exercise with theoretical frameworks."
JSON Response:
{
  "sufficient": false,
  "gapType": "MISSING_CLARITY",
  "detectedLevel": "unclear"
}

### OUTPUT FORMAT
Respond ONLY with a valid JSON object matching:
{
  "sufficient": boolean,
  "gapType": "MISSING_EXAMPLE" | "MISSING_DAILY_IMPACT" | "MISSING_CONSEQUENCES" | "MISSING_STAKEHOLDERS" | "MISSING_LEVEL" | "MISSING_CLARITY" | null,
  "detectedLevel": "individual" | "team" | "leadership" | "system" | "unclear"
}
`;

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
    const missingExampleMapping = FOLLOW_UP_MAPPING.MISSING_EXAMPLE;
    return {
      sufficient: false,
      gapType: 'MISSING_EXAMPLE',
      detectedLevel: 'unclear',
      followUpIndex: missingExampleMapping.index,
      followUpQuestion: getContent(lang).followUpQuestions[missingExampleMapping.index] || missingExampleMapping.en,
    };
  }

  const rubricInfo = QUESTION_RUBRICS[questionNumber] || {
    id: `Q${questionNumber}`,
    rubric: 'Sufficient if it names a concrete situation and provides meaningful detail.',
  };

  const userMessage = `Question (Q${questionNumber}): "${questionText}"
Question Rubric: ${rubricInfo.rubric}
Participant Answer: "${cleanAnswer}"`;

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

    const sufficient = Boolean(parsed.sufficient);
    const validGapTypes: GapType[] = [
      'MISSING_EXAMPLE',
      'MISSING_DAILY_IMPACT',
      'MISSING_CONSEQUENCES',
      'MISSING_STAKEHOLDERS',
      'MISSING_LEVEL',
      'MISSING_CLARITY',
    ];

    let gapType: GapType = null;
    if (!sufficient) {
      if (validGapTypes.includes(parsed.gapType)) {
        gapType = parsed.gapType as GapType;
      } else {
        gapType = 'MISSING_CLARITY';
      }
    }

    const validLevels: DetectedLevel[] = ['individual', 'team', 'leadership', 'system', 'unclear'];
    const detectedLevel: DetectedLevel = validLevels.includes(parsed.detectedLevel)
      ? parsed.detectedLevel
      : 'unclear';

    let followUpIndex: number | null = null;
    let followUpQuestion: string | null = null;

    if (!sufficient && gapType) {
      const mapping = FOLLOW_UP_MAPPING[gapType];
      followUpIndex = mapping.index;
      followUpQuestion = getContent(lang).followUpQuestions[mapping.index] || mapping.en;
    }

    return {
      sufficient,
      gapType,
      detectedLevel,
      followUpIndex,
      followUpQuestion,
    };
  } catch (error) {
    console.error('[Evaluator] Error during evaluation:', error);
    return fallbackResult;
  }
}
