import { TrustFormulaBreakdown, TrustTier } from '../types/agent';

export interface TrustCalculationInput {
  successRatePct: number; // 0 - 100
  avgLatencyMs: number; // e.g., 15ms - 1200ms
  uptimePct: number; // 0 - 100
  validationScore: number; // 0 - 100 (from manifest + schema validation)
}

/**
 * Automated Trust Score Engine (FEATURE 6)
 *
 * Formula:
 * - 40% Success Rate
 * - 20% Latency
 * - 20% Uptime
 * - 20% Validation
 */
export const trustScoreEngine = {
  /**
   * Normalizes latency in milliseconds into a 0 - 100 performance score.
   * <= 25ms => 100
   * 100ms   => 90
   * 250ms   => 75
   * 500ms   => 50
   * >= 1000ms => 15
   */
  computeLatencyScore(latencyMs: number): number {
    if (latencyMs <= 25) return 100;
    if (latencyMs <= 100) {
      return Math.round(100 - ((latencyMs - 25) / 75) * 10);
    }
    if (latencyMs <= 250) {
      return Math.round(90 - ((latencyMs - 100) / 150) * 15);
    }
    if (latencyMs <= 600) {
      return Math.round(75 - ((latencyMs - 250) / 350) * 35);
    }
    return Math.max(10, Math.round(40 - ((latencyMs - 600) / 600) * 30));
  },

  /**
   * Calculates the weighted overall trust score and detailed component breakdown.
   */
  calculateTrustScore(input: TrustCalculationInput): {
    overallScore: number;
    tier: TrustTier;
    breakdown: TrustFormulaBreakdown;
  } {
    const rawSuccessScore = Math.max(0, Math.min(100, input.successRatePct));
    const rawLatencyScore = this.computeLatencyScore(input.avgLatencyMs);
    const rawUptimeScore = Math.max(0, Math.min(100, input.uptimePct));
    const rawValidationScore = Math.max(0, Math.min(100, input.validationScore));

    // Exact 40% / 20% / 20% / 20% weights
    const successRateComponent = Number((rawSuccessScore * 0.4).toFixed(2));
    const latencyComponent = Number((rawLatencyScore * 0.2).toFixed(2));
    const uptimeComponent = Number((rawUptimeScore * 0.2).toFixed(2));
    const validationComponent = Number((rawValidationScore * 0.2).toFixed(2));

    const overallScore = Math.min(
      100,
      Math.max(
        0,
        Math.round(
          successRateComponent +
            latencyComponent +
            uptimeComponent +
            validationComponent
        )
      )
    );

    const tier: TrustTier =
      overallScore >= 95
        ? 'verified-sovereign'
        : overallScore >= 88
        ? 'enterprise-trusted'
        : overallScore >= 75
        ? 'community-audited'
        : 'unverified';

    return {
      overallScore,
      tier,
      breakdown: {
        successRateComponent,
        latencyComponent,
        uptimeComponent,
        validationComponent,
        rawSuccessScore: Math.round(rawSuccessScore),
        rawLatencyScore: Math.round(rawLatencyScore),
        rawUptimeScore: Math.round(rawUptimeScore),
        rawValidationScore: Math.round(rawValidationScore),
      },
    };
  },
};

