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

import { getTranslatedContent as deeplTranslate } from '../src/lib/translator';

async function testDeepL() {
  console.log('Testing DeepL translation with loaded .env.local...');

  console.log('\nTesting DeepL translation for Portuguese ("Portuguese")...');
  const ptRes = await deeplTranslate('Portuguese');

  console.log('\n--- PORTUGUESE TRANSLATION RESULTS ---');
  console.log('Supported:', ptRes.supported);
  console.log('Q1 Text:', ptRes.content.questions[0].text);
  console.log('Follow-up 1 Text:', ptRes.content.followUpQuestions[0]);
  console.log('Completion Message:', ptRes.content.completion.message);
  console.log('UI Chrome (Heading):', ptRes.content.intake.heading);

  console.log('\nTesting DeepL translation for Unsupported language ("Klingon")...');
  const unsupportedRes = await deeplTranslate('Klingon');
  console.log('\n--- UNSUPPORTED LANGUAGE RESULTS ---');
  console.log('Supported:', unsupportedRes.supported);
  console.log('Notice:', unsupportedRes.notice);
  console.log('Q1 Text (English fallback):', unsupportedRes.content.questions[0].text);
}

testDeepL().catch(console.error);
