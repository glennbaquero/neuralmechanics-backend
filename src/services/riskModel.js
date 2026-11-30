export const RISK_MODEL = Object.freeze({
  intercept: -30,
  coefficients: Object.freeze({
    age: 0.5,
    systolicBloodPressure: 0.3,
  }),
  highRiskThreshold: 50,
});

export const RISK_LEVELS = Object.freeze({
  LOW: 'Low Risk',
  HIGH: 'High Risk',
});

const roundToCents = (value) => Math.round(value * 100) / 100;

export function calculateRiskScore({ age, systolicBloodPressure }, model = RISK_MODEL) {
  const score =
    age * model.coefficients.age +
    systolicBloodPressure * model.coefficients.systolicBloodPressure +
    model.intercept;
  return roundToCents(score);
}

export function categorizeRisk(score, model = RISK_MODEL) {
  return score >= model.highRiskThreshold ? RISK_LEVELS.HIGH : RISK_LEVELS.LOW;
}

export function assessRisk(input) {
  const riskScore = calculateRiskScore(input);
  return { riskScore, riskLevel: categorizeRisk(riskScore) };
}
