import { evaluateAnswer, EvaluationResult } from '../src/lib/evaluator';
import { enContent } from '../src/content/en';

interface TestCase {
  qNum: number;
  type: 'SUFFICIENT' | 'INSUFFICIENT';
  expectedCategory?: string;
  answer: string;
}

const TEST_CASES: TestCase[] = [
  // Q1 — Target: MISSING_EXAMPLE
  {
    qNum: 1,
    type: 'SUFFICIENT',
    answer: 'I felt satisfied when leading the Q3 payment gateway migration for the backend team. Completing it on time gave us high reliability and brought positive recognition from leadership.',
  },
  {
    qNum: 1,
    type: 'INSUFFICIENT',
    expectedCategory: 'MISSING_EXAMPLE',
    answer: 'I feel satisfied whenever good work is accomplished by our department and everyone is happy.',
  },

  // Q2 — Target: MISSING_DAILY_IMPACT
  {
    qNum: 2,
    type: 'SUFFICIENT',
    answer: 'Planning is critical during cloud infra maintenance windows because without a roll-back sequence, unexpected database locks cause 30-minute system outages for active users.',
  },
  {
    qNum: 2,
    type: 'INSUFFICIENT',
    expectedCategory: 'MISSING_DAILY_IMPACT',
    answer: 'In our department, planning is extremely critical during annual budget reviews and software releases.',
  },

  // Q3 — Target: MISSING_CONSEQUENCES
  {
    qNum: 3,
    type: 'SUFFICIENT',
    answer: 'I get frustrated during quarterly sprint allocation because mid-sprint scope pivots delay features by weeks, causing team friction and lost developer motivation.',
  },
  {
    qNum: 3,
    type: 'INSUFFICIENT',
    expectedCategory: 'MISSING_CONSEQUENCES',
    answer: 'I get frustrated during sprint planning because requirements change daily, which causes developers to spend extra hours updating tickets every morning.',
  },

  // Q4 — Target: MISSING_CLARITY
  {
    qNum: 4,
    type: 'SUFFICIENT',
    answer: 'I feel indifferent during mandatory weekly status syncs because decisions are pre-determined by directors, leaving attendees disengaged without any real say.',
  },
  {
    qNum: 4,
    type: 'INSUFFICIENT',
    expectedCategory: 'MISSING_CLARITY',
    answer: 'Sometimes organizational dynamics create vague friction around strategic alignment frameworks.',
  },

  // Q5 — Target: MISSING_STAKEHOLDERS
  {
    qNum: 5,
    type: 'SUFFICIENT',
    answer: 'Legacy deployment approvals stall for 4 days per release cycle, reducing shipping velocity and demoralizing product developers across the engineering org.',
  },
  {
    qNum: 5,
    type: 'INSUFFICIENT',
    expectedCategory: 'MISSING_STAKEHOLDERS',
    answer: 'Legacy build deployments stall for days, causing massive operational friction and damaging strategic quarter goals.',
  },

  // Q6 — Target: MISSING_LEVEL
  {
    qNum: 6,
    type: 'SUFFICIENT',
    answer: 'During a major database outage, I restored the master node in 10 minutes, protecting data integrity for 10,000 active merchant accounts.',
  },
  {
    qNum: 6,
    type: 'INSUFFICIENT',
    expectedCategory: 'MISSING_LEVEL',
    answer: 'During outage resolution, restoring master cluster nodes prevented data corruption and saved $50,000 in SLA penalties for affected enterprise customers.',
  },

  // Q7 — Target: MISSING_EXAMPLE
  {
    qNum: 7,
    type: 'SUFFICIENT',
    answer: 'I am worried about our single-point-of-failure in security compliance auditing because a failed audit would freeze enterprise customer contracts and risk our SOC2 certification.',
  },
  {
    qNum: 7,
    type: 'INSUFFICIENT',
    expectedCategory: 'MISSING_EXAMPLE',
    answer: 'Work is stressful sometimes and I worry about vague operational issues.',
  },

  // Q8 — Target: MISSING_DAILY_IMPACT
  {
    qNum: 8,
    type: 'SUFFICIENT',
    answer: 'Pair programming with junior developers on complex refactoring tasks brings me genuine joy because seeing their breakthrough moments makes daily work rewarding.',
  },
  {
    qNum: 8,
    type: 'INSUFFICIENT',
    expectedCategory: 'MISSING_DAILY_IMPACT',
    answer: 'General team celebrations and high company morale make me happy.',
  },
];

async function runTestSuite() {
  console.log('\n==========================================================================');
  console.log('       NEXOR INTERVIEW ENGINE — EVALUATOR MANDATORY TEST HARNESS');
  console.log('==========================================================================\n');

  const results: Array<{
    qNum: number;
    testType: string;
    answer: string;
    sufficient: boolean;
    gapType: string;
    detectedLevel: string;
    followUpIdx: string;
    passed: boolean;
  }> = [];

  const foundGapTypes = new Set<string>();
  let sufficientPassCount = 0;
  const totalSufficientTests = 8;

  for (const tc of TEST_CASES) {
    const qObj = enContent.questions.find((q) => q.id === tc.qNum);
    const qText = qObj ? qObj.text : '';

    console.log(`Testing Q${tc.qNum} [${tc.type}]...`);
    const evalRes: EvaluationResult = await evaluateAnswer(tc.qNum, qText, tc.answer, 'en');

    // Pacing delay between requests to respect Groq free-tier RPM rate limits
    await new Promise((r) => setTimeout(r, 2500));

    let passed = false;
    if (tc.type === 'SUFFICIENT') {
      passed = evalRes.sufficient === true && evalRes.gapType === null;
      if (passed) sufficientPassCount++;
    } else {
      passed = evalRes.sufficient === false && evalRes.gapType !== null;
      if (evalRes.gapType) {
        foundGapTypes.add(evalRes.gapType);
      }
    }

    results.push({
      qNum: tc.qNum,
      testType: tc.type,
      answer: tc.answer.length > 50 ? tc.answer.substring(0, 47) + '...' : tc.answer,
      sufficient: evalRes.sufficient,
      gapType: evalRes.gapType || 'null',
      detectedLevel: evalRes.detectedLevel,
      followUpIdx: evalRes.followUpIndex !== null && evalRes.followUpIndex !== undefined ? String(evalRes.followUpIndex) : 'N/A',
      passed,
    });
  }

  console.log('\n-----------------------------------------------------------------------------------------------------------------------------');
  console.log('| Q# | Type         | Sufficient | Gap Type             | Detected Level | Follow-Up Index | Status |');
  console.log('-----------------------------------------------------------------------------------------------------------------------------');
  for (const r of results) {
    const qStr = `Q${r.qNum}`.padEnd(4);
    const typeStr = r.testType.padEnd(12);
    const suffStr = String(r.sufficient).padEnd(10);
    const gapStr = r.gapType.padEnd(20);
    const levelStr = r.detectedLevel.padEnd(14);
    const idxStr = r.followUpIdx.padEnd(15);
    const statusStr = r.passed ? '✓ PASS' : '✗ FAIL';
    console.log(`| ${qStr} | ${typeStr} | ${suffStr} | ${gapStr} | ${levelStr} | ${idxStr} | ${statusStr} |`);
  }
  console.log('-----------------------------------------------------------------------------------------------------------------------------\n');

  console.log(`Sufficient Tests Passing: ${sufficientPassCount} / ${totalSufficientTests}`);
  console.log(`Unique Insufficient Gap Types Detected: ${foundGapTypes.size} / 6`);
  console.log(`Gap Types Found: [${Array.from(foundGapTypes).join(', ')}]\n`);

  const requiredGapTypes = [
    'MISSING_EXAMPLE',
    'MISSING_DAILY_IMPACT',
    'MISSING_CONSEQUENCES',
    'MISSING_STAKEHOLDERS',
    'MISSING_LEVEL',
    'MISSING_CLARITY',
  ];

  const allGapsPresent = requiredGapTypes.every((g) => foundGapTypes.has(g));

  if (sufficientPassCount === 8 && allGapsPresent) {
    console.log('✅ ALL MANDATORY TEST HARNESS REQUIREMENTS PASSED SUCCESSFULLY!\n');
    process.exit(0);
  } else {
    console.error('❌ TEST HARNESS FAILED REQUIREMENTS.');
    if (sufficientPassCount !== 8) {
      console.error(`- Expected 8 sufficient answers to pass, but got ${sufficientPassCount}`);
    }
    if (!allGapsPresent) {
      const missing = requiredGapTypes.filter((g) => !foundGapTypes.has(g));
      console.error(`- Missing required gap types in results: ${missing.join(', ')}`);
    }
    process.exit(1);
  }
}

runTestSuite().catch((err) => {
  console.error('Unhandled test suite error:', err);
  process.exit(1);
});
