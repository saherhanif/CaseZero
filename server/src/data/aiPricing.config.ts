export interface AIModelPricing {
  input: number;
  cachedInput: number;
  output: number;
  cacheWrite30m?: number;
  cacheWrite12h?: number;
}

export const aiPricing: Record<string, AIModelPricing> = {
  "gpt-4.1-mini": {
    input: 0.4,
    cachedInput: 0.1,
    output: 1.6
  },

  "gpt-6.1-terra": {
    input: 1.0,
    cachedInput: 0.05,
    output: 5.0,
    cacheWrite30m: 1.25,
    cacheWrite12h: 2.5
  }
};
