/** Alert burden for a screening rule or prediction model applied to n patients. */
export function alertMetrics(n: number, prevalence: number, sensitivity: number, specificity: number) {
  const trueAlerts = n * prevalence * sensitivity;
  const falseAlerts = n * (1 - prevalence) * (1 - specificity);
  const alerts = trueAlerts + falseAlerts;
  const missed = n * prevalence * (1 - sensitivity);
  const ppv = alerts > 0 ? trueAlerts / alerts : 0;
  return { trueAlerts, falseAlerts, alerts, missed, ppv, perTrue: ppv > 0 ? 1 / ppv : Infinity };
}
