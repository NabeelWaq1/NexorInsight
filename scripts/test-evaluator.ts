import { evaluateAnswer, EvaluationResult } from '../src/lib/evaluator';
import { enContent } from '../src/content/en';

interface TestCase {
  name: string;
  answer: string;
  expectedSufficient: boolean; // if shouldFollowUp is true, sufficient is false
}

const TEST_CASES: TestCase[] = [
  {
    name: 'Single sentence',
    answer: 'I feel communication between teams could be better.',
    expectedSufficient: false, // Should trigger follow-up
  },
  {
    name: 'Multiple sentences',
    answer: 'I feel communication between teams could be better. We often discover important changes too late, which makes it harder to coordinate our work.',
    expectedSufficient: true, // Should NOT trigger follow-up
  },
  {
    name: 'Long single sentence',
    answer: 'I feel that the lack of clear direction from upper management regarding the quarterly goals leads to significant confusion and delays for the engineering teams who are trying to plan their sprints effectively without knowing what the true priorities are.',
    expectedSufficient: false, // Should trigger follow-up
  },
  {
    name: 'Empty response',
    answer: '',
    expectedSufficient: false, // Should trigger follow-up
  }
];

async function runTestSuite() {
  console.log('\n==========================================================================');
  console.log('       NEXOR INTERVIEW ENGINE — EVALUATOR TEST HARNESS');
  console.log('==========================================================================\n');

  let passedCount = 0;
  const results: any[] = [];

  for (const tc of TEST_CASES) {
    console.log(`Testing: ${tc.name}...`);
    // Pass Q1 for all since it doesn't matter anymore
    const evalRes: EvaluationResult = await evaluateAnswer(1, "How are you?", tc.answer, 'en');

    await new Promise((r) => setTimeout(r, 2500));

    const passed = evalRes.sufficient === tc.expectedSufficient;
    if (passed) passedCount++;

    results.push({
      name: tc.name,
      answer: tc.answer.length > 50 ? tc.answer.substring(0, 47) + '...' : tc.answer,
      sufficient: evalRes.sufficient,
      followUp: evalRes.followUpQuestion || 'null',
      passed,
    });
  }

  console.log('\n-------------------------------------------------------------------------------------------------------');
  console.log('| Test Name            | Sufficient | Follow-Up Triggered | Status |');
  console.log('-------------------------------------------------------------------------------------------------------');
  for (const r of results) {
    const nameStr = r.name.padEnd(20);
    const suffStr = String(r.sufficient).padEnd(10);
    const trigStr = String(!r.sufficient).padEnd(19);
    const statusStr = r.passed ? '✓ PASS' : '✗ FAIL';
    console.log(`| ${nameStr} | ${suffStr} | ${trigStr} | ${statusStr} |`);
  }
  console.log('-------------------------------------------------------------------------------------------------------\n');

  console.log(`Tests Passing: ${passedCount} / ${TEST_CASES.length}`);

  if (passedCount === TEST_CASES.length) {
    console.log('✅ ALL TESTS PASSED SUCCESSFULLY!\n');
    process.exit(0);
  } else {
    console.error('❌ TEST HARNESS FAILED REQUIREMENTS.');
    process.exit(1);
  }
}

runTestSuite().catch((err) => {
  console.error('Unhandled test suite error:', err);
  process.exit(1);
});

