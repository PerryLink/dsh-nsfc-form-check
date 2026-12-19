import { describe, it, expect } from 'vitest';
import { runNsfcFormCheckV2 } from '../src/v2-compliance-v2.js';

describe('dsh-nsfc-form-check v2 compliance', () => {
  it('blocks applicant exceeding 2 concurrent NSFC projects', () => {
    const res = runNsfcFormCheckV2(
      { docId: 'NSFC-1', text: 'General program proposal', fields: { concurrentSeniorProjects: 3 } },
      undefined,
      { asOfDate: '2026-06-01' },
    );
    expect(res.offlineOnlyEnforced).toBe(true);
    expect(res.passedDeterministicGate).toBe(false);
  });
});
