import assert from 'node:assert/strict';
import { after, before, describe, it } from 'node:test';
import { calculateRiskScore, categorizeRisk } from '../src/services/riskModel.js';
import { startServer } from './helpers.js';

describe('risk model', () => {
  it('applies (age * C1) + (SBP * C2) + C0', () => {
    assert.equal(calculateRiskScore({ age: 30, systolicBloodPressure: 120 }), 21);
    assert.equal(calculateRiskScore({ age: 55, systolicBloodPressure: 140 }), 39.5);
    assert.equal(calculateRiskScore({ age: 70, systolicBloodPressure: 160 }), 53);
  });

  it('removes floating point noise', () => {
    assert.equal(calculateRiskScore({ age: 38.5, systolicBloodPressure: 121 }), 25.55);
  });

  it('does not clamp the score', () => {
    assert.equal(calculateRiskScore({ age: 0, systolicBloodPressure: 50 }), -15);
    assert.equal(calculateRiskScore({ age: 130, systolicBloodPressure: 300 }), 125);
  });

  it('is High Risk at 50 or above, otherwise Low Risk', () => {
    assert.equal(categorizeRisk(49.99), 'Low Risk');
    assert.equal(categorizeRisk(50), 'High Risk');
    assert.equal(categorizeRisk(80), 'High Risk');
  });
});

describe('POST /risk-assessment', () => {
  let api;
  before(async () => { api = await startServer(); });
  after(() => api.close());

  it('returns score and level (200)', async () => {
    const res = await api.post('/risk-assessment', { age: 70, systolicBloodPressure: 160 });
    assert.equal(res.status, 200);
    assert.equal(res.body.riskScore, 53);
    assert.equal(res.body.riskLevel, 'High Risk');
  });

  it('returns Low Risk below 50 (200)', async () => {
    const res = await api.post('/risk-assessment', { age: 55, systolicBloodPressure: 140 });
    assert.equal(res.status, 200);
    assert.equal(res.body.riskScore, 39.5);
    assert.equal(res.body.riskLevel, 'Low Risk');
  });

  it('rejects missing / invalid input (400)', async () => {
    const res = await api.post('/risk-assessment', { age: -1 });
    assert.equal(res.status, 400);
    const fields = res.body.details.map((detail) => detail.field);
    assert.deepEqual(fields, ['age', 'systolicBloodPressure']);
  });
});
