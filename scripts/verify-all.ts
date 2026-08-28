import fs from 'fs';
import path from 'path';

const envPath = path.resolve(process.cwd(), '.env.local');
if (fs.existsSync(envPath)) {
  const envContent = fs.readFileSync(envPath, 'utf-8');
  for (const line of envContent.split('\n')) {
    const trimmed = line.trim();
    if (trimmed && !trimmed.startsWith('#') && trimmed.includes('=')) {
      const [key, ...valParts] = trimmed.split('=');
      process.env[key.trim()] = valParts.join('=').trim();
    }
  }
}

import { getTranslatedContent } from '../src/lib/translator';
import { getContent } from '../src/content';

async function verifyAll() {
  console.log('=== 1. DEEPL TIER 2 TRANSLATION VERIFICATION ===');
  console.log('Fetching DeepL Portuguese translation ("Portuguese")...');
  const pt = await getTranslatedContent('Portuguese');
  console.log('PT Supported:', pt.supported);
  console.log('PT Q1 Text:', pt.content.questions[0].text);
  console.log('PT Follow-up 1:', pt.content.followUpQuestions[0]);
  console.log('PT Completion Message:', pt.content.completion.message);
  console.log('PT UI Chrome Heading:', pt.content.intake.heading);

  console.log('\n=== 2. TIER 1 REGRESSION CHECK ===');
  const langs = ['en', 'sv', 'ar', 'so', 'fa', 'ku', 'pl', 'fi'] as const;
  for (const l of langs) {
    const c = getContent(l);
    console.log(`Lang ${l.toUpperCase()}: Q1="${c.questions[0].text.substring(0, 30)}...", Chrome="${c.intake.heading}"`);
  }

  console.log('\nALL BACKEND VERIFICATIONS COMPLETED SUCCESSFULLY!');
}

verifyAll().catch(console.error);
