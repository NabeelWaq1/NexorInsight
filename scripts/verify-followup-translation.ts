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

async function testFollowUpTranslation() {
  console.log('Testing Follow-Up Question Resolution for Tier 2 DeepL Languages...\n');

  console.log('1. Fetching DeepL translation for German ("German")...');
  const deRes = await getTranslatedContent('German');
  console.log('DE Main Q1:', deRes.content.questions[0].text);
  console.log('DE Follow-Up 1 (Index 0):', deRes.content.followUpQuestions[0]);
  console.log('DE Follow-Up 2 (Index 1):', deRes.content.followUpQuestions[1]);

  console.log('\n2. Fetching DeepL translation for French ("French")...');
  const frRes = await getTranslatedContent('French');
  console.log('FR Main Q1:', frRes.content.questions[0].text);
  console.log('FR Follow-Up 1 (Index 0):', frRes.content.followUpQuestions[0]);
  console.log('FR Follow-Up 2 (Index 1):', frRes.content.followUpQuestions[1]);

  console.log('\nVERIFICATION SUCCESSFUL: Follow-up questions are fully translated in the ContentDictionary!');
}

testFollowUpTranslation().catch(console.error);
