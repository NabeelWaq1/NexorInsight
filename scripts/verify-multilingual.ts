import { getContent, Language } from '../src/content';
import { evaluateAnswer } from '../src/lib/evaluator';

const languages: Language[] = ['en', 'sv', 'ar', 'so', 'fa', 'ku', 'pl', 'fi', 'other'];

async function testMultilingual() {
  console.log('=== MULTILINGUAL CONTENT VERIFICATION ===\n');

  for (const lang of languages) {
    const content = getContent(lang);
    console.log(`Language: ${lang}`);
    console.log(`- Intake Heading (UI Chrome, must be "Welcome"): "${content.intake.heading}"`);
    console.log(`- Intake Name Label (UI Chrome, must be "Full Name"): "${content.intake.nameLabel}"`);
    console.log(`- Question Screen Next Button (UI Chrome, must be "Next"): "${content.questionScreen.nextButton}"`);
    console.log(`- Q1 Text (Translated): ${content.questions[0].text}`);
    console.log(`- Q1 Placeholder (UI Chrome, must be "Type your answer here..."): "${content.questions[0].placeholder}"`);
    console.log(`- Follow-up 1 (Translated): ${content.followUpQuestions[0]}`);
    console.log(`- Completion Message (Translated): ${content.completion.message}`);
    console.log('-----------------------------------');
  }

  console.log('\n=== SWEDISH FOLLOW-UP EVALUATION TEST ===\n');
  const svEval = await evaluateAnswer(1, getContent('sv').questions[0].text, '', 'sv');
  console.log('Swedish empty answer evaluation result:', svEval);
}

testMultilingual().catch(console.error);
