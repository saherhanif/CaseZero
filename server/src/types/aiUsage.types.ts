export interface AIUsage {
  input_tokens: number;
  output_tokens: number;
  total_tokens: number;

  input_tokens_details?: {
    cached_tokens?: number;
    cache_write_tokens?: number;

    cache_write_tokens_details?: {
      ttl_30m_tokens?: number;
      ttl_12h_tokens?: number;
    } | null;
  } | null;

  output_tokens_details?: {
    reasoning_tokens?: number;
  } | null;
}

export interface AIUsageSummary {
  service: string;
  model: string;
  requests: number;
  inputTokens: number;
  outputTokens: number;
  cachedTokens: number;
  reasoningTokens: number;
  totalTokens: number;
  estimatedCost: number;
  unpricedRequests: number;
}
