import type { AIUsage, AIUsageSummary } from "../types/aiUsage.types";

import { aiPricing } from "../data/aiPricing.config";

const usageRecords = new Map<string, AIUsageSummary>();

export function calculateAIUsageCost(model: string, usage: AIUsage): number | null {
  const modelKey = Object.keys(aiPricing).find((name) => model === name || model.startsWith(`${name}-`));

  if (!modelKey) {
    return null;
  }

  const pricing = aiPricing[modelKey];

  const cachedTokens = usage.input_tokens_details?.cached_tokens ?? 0;

  const writeDetails = usage.input_tokens_details?.cache_write_tokens_details;

  const cacheWrite12hTokens = writeDetails?.ttl_12h_tokens ?? 0;

  const cacheWriteTokens = usage.input_tokens_details?.cache_write_tokens ?? (writeDetails?.ttl_30m_tokens ?? 0) + cacheWrite12hTokens;

  const cacheWrite30mTokens = cacheWriteTokens - cacheWrite12hTokens;

  const regularInputTokens = usage.input_tokens - cachedTokens - cacheWriteTokens;

  if (
    regularInputTokens < 0 ||
    cacheWrite30mTokens < 0 ||
    (cacheWrite30mTokens > 0 && pricing.cacheWrite30m === undefined) ||
    (cacheWrite12hTokens > 0 && pricing.cacheWrite12h === undefined)
  ) {
    return null;
  }

  const cost =
    regularInputTokens * pricing.input +
    cachedTokens * pricing.cachedInput +
    cacheWrite30mTokens * (pricing.cacheWrite30m ?? 0) +
    cacheWrite12hTokens * (pricing.cacheWrite12h ?? 0) +
    usage.output_tokens * pricing.output;

  return cost / 1_000_000;
}

export function recordAIUsage(service: string, model: string, usage?: AIUsage | null) {
  const key = `${service}:${model}`;

  const record = usageRecords.get(key) ?? {
    service,
    model,
    requests: 0,
    inputTokens: 0,
    outputTokens: 0,
    cachedTokens: 0,
    reasoningTokens: 0,
    totalTokens: 0,
    estimatedCost: 0,
    unpricedRequests: 0
  };

  record.requests++;

  if (usage) {
    record.inputTokens += usage.input_tokens;
    record.outputTokens += usage.output_tokens;
    record.totalTokens += usage.total_tokens;

    record.cachedTokens += usage.input_tokens_details?.cached_tokens ?? 0;

    record.reasoningTokens += usage.output_tokens_details?.reasoning_tokens ?? 0;

    const cost = calculateAIUsageCost(model, usage);

    if (cost === null) {
      record.unpricedRequests++;
    } else {
      record.estimatedCost += cost;
    }
  } else {
    record.unpricedRequests++;
  }

  usageRecords.set(key, record);
}

export function getAIUsageSummary() {
  const services = [...usageRecords.values()].map((record) => ({
    ...record
  }));

  const totalRequests = services.reduce((total, record) => total + record.requests, 0);

  const totalTokens = services.reduce((total, record) => total + record.totalTokens, 0);

  const totalCost = services.reduce((total, record) => total + record.estimatedCost, 0);

  const unpricedRequests = services.reduce((total, record) => total + record.unpricedRequests, 0);

  return {
    services,
    totalRequests,
    totalTokens,
    totalCost,
    unpricedRequests
  };
}

export function printAIUsageSummary() {
  const summary = getAIUsageSummary();

  console.log("\nAI USAGE SUMMARY");
  console.log("------------------------------");

  console.table(
    summary.services.map((record) => ({
      service: record.service,
      model: record.model,
      requests: record.requests,
      input: record.inputTokens,
      output: record.outputTokens,
      cached: record.cachedTokens,
      reasoning: record.reasoningTokens,
      total: record.totalTokens,
      cost: `$${record.estimatedCost.toFixed(6)}`
    }))
  );

  console.log(`Total requests: ${summary.totalRequests}`);
  console.log(`Total tokens: ${summary.totalTokens}`);
  console.log(`Total estimated cost: $${summary.totalCost.toFixed(6)}`);

  if (summary.unpricedRequests > 0) {
    console.log(`Unpriced requests: ${summary.unpricedRequests}`);
  }
}
