import fs from 'fs';
import path from 'path';

// Load .env.local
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

async function verifyValidationAndUniqueness() {
  const { supabaseAdmin } = await import('../src/lib/supabase');
  console.log('=== VERIFICATION: PARTICIPANT ID UNIQUENESS & REQUIRED VALIDATION ===\n');

  const testId = `VERIFY-ID-${Date.now()}`;
  const testOrg = 'Verification Org';

  console.log(`1. Testing FIRST interview creation with participant_id "${testId}"...`);
  const res1 = await fetch('http://localhost:3000/api/supabase/interview', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      action: 'create',
      participant_id: testId,
      organization: testOrg,
      language: 'en',
    }),
  });

  const json1 = await res1.json();
  console.log(`   Response status: ${res1.status}`);
  console.log(`   Response json:`, json1);

  if (res1.status !== 200 || !json1.success || !json1.interview_id) {
    throw new Error('FAILED: First interview creation should succeed.');
  }
  console.log('   ✓ First creation succeeded as expected.\n');

  console.log(`2. Testing SECOND interview creation with SAME participant_id "${testId}"...`);
  const res2 = await fetch('http://localhost:3000/api/supabase/interview', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      action: 'create',
      participant_id: testId,
      organization: testOrg,
      language: 'en',
    }),
  });

  const json2 = await res2.json();
  console.log(`   Response status: ${res2.status}`);
  console.log(`   Response json:`, json2);

  if (res2.status !== 409 || json2.success !== false || !json2.isDuplicate) {
    throw new Error('FAILED: Second interview creation with same ID should be blocked with 409 duplicate status.');
  }
  if (!json2.error.includes('already been used')) {
    throw new Error('FAILED: Error message does not inform user that participant number was already used.');
  }
  console.log('   ✓ Duplicate creation blocked with clear user-friendly error message as expected.\n');

  console.log(`3. Testing THIRD interview creation with DIFFERENT participant_id "${testId}-NEW"...`);
  const res3 = await fetch('http://localhost:3000/api/supabase/interview', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      action: 'create',
      participant_id: `${testId}-NEW`,
      organization: testOrg,
      language: 'en',
    }),
  });

  const json3 = await res3.json();
  console.log(`   Response status: ${res3.status}`);
  console.log(`   Response json:`, json3);

  if (res3.status !== 200 || !json3.success || !json3.interview_id) {
    throw new Error('FAILED: Creation with different unused participant number should succeed.');
  }
  console.log('   ✓ Creation with new participant number succeeded as expected.\n');

  console.log('4. Testing SAFETY NET: Directly attempting DB insert with duplicate participant_id...');
  const { data: dbData, error: dbError } = await supabaseAdmin
    .from('interviews')
    .insert({
      participant_id: testId,
      organization: testOrg,
      language: 'en',
      language_tier: 'tier1',
      status: 'in_progress',
    })
    .select('id')
    .single();

  console.log('   DB Error code:', dbError?.code);
  console.log('   DB Error message:', dbError?.message);

  if (!dbError) {
    throw new Error('FAILED: Database should reject duplicate participant_id via UNIQUE constraint.');
  }
  console.log('   ✓ Database UNIQUE constraint rejected duplicate participant_id as expected.\n');

  // Clean up test data from interviews table
  console.log('5. Cleaning up test entries from DB...');
  await supabaseAdmin.from('interviews').delete().eq('participant_id', testId);
  await supabaseAdmin.from('interviews').delete().eq('participant_id', `${testId}-NEW`);
  console.log('   ✓ Cleaned up test data.\n');

  console.log('=== ALL PARTICIPANT ID UNIQUENESS & SAFETY NET VERIFICATIONS PASSED ===');
}

verifyValidationAndUniqueness().catch((err) => {
  console.error('VERIFICATION ERROR:', err);
  process.exit(1);
});
