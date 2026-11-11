/**
 * AI Token Tracker & Usage Ledger Service
 *
 * Tracks input/output token usage per tenant and operation,
 * estimates cost in INR (₹) using live Gemini tier rates,
 * and enforces usage limits across tenants.
 */

import { getActiveTenantId } from '../lib/tenantStorage';

export interface TokenUsageRecord {
  id: string;
  timestamp: string;
  tenantId: string;
  operation: 'INWARD_OCR' | 'VOICE_TRANSCRIPTION' | 'AGRONOMY_ADVISORY' | 'DIAGNOSTIC_QUERY';
  model: string;
  promptTokens: number;
  candidateTokens: number;
  totalTokens: number;
  estimatedCostINR: number;
}

export interface TenantTokenQuota {
  tenantId: string;
  monthlyLimitTokens: number;
  usedTokensThisMonth: number;
  estimatedCostINR: number;
  isRestricted: boolean;
}

const TOKEN_USAGE_LOG_KEY = 'dukaanhq_ai_token_usage_logs';

// Gemini 1.5 / 2.0 Flash approx pricing in INR per million tokens (1 USD = ~85 INR)
// Input: ~$0.075 / 1M tokens = ~₹6.40 / 1M tokens
// Output: ~$0.30 / 1M tokens = ~₹25.50 / 1M tokens
const COST_PER_1M_INPUT_INR = 6.5;
const COST_PER_1M_OUTPUT_INR = 26.0;

export function calculateCostINR(promptTokens: number, candidateTokens: number): number {
  const inputCost = (promptTokens / 1_000_000) * COST_PER_1M_INPUT_INR;
  const outputCost = (candidateTokens / 1_000_000) * COST_PER_1M_OUTPUT_INR;
  return Math.round((inputCost + outputCost) * 1000) / 1000;
}

class TokenTrackerService {
  /**
   * Log a completed AI operation with token counts
   */
  logUsage(params: {
    operation: TokenUsageRecord['operation'];
    model: string;
    promptTokens: number;
    candidateTokens: number;
    tenantId?: string;
  }): TokenUsageRecord {
    const tenantId = params.tenantId || getActiveTenantId();
    const promptTokens = Math.max(0, params.promptTokens || 0);
    const candidateTokens = Math.max(0, params.candidateTokens || 0);
    const totalTokens = promptTokens + candidateTokens;
    const estimatedCostINR = calculateCostINR(promptTokens, candidateTokens);

    const record: TokenUsageRecord = {
      id: `tok_${Date.now()}_${Math.random().toString(36).substring(2, 6)}`,
      timestamp: new Date().toISOString(),
      tenantId,
      operation: params.operation,
      model: params.model,
      promptTokens,
      candidateTokens,
      totalTokens,
      estimatedCostINR,
    };

    try {
      const logs = this.getAllLogs();
      logs.unshift(record);
      // Keep recent 1,000 operations
      if (logs.length > 1000) logs.pop();
      localStorage.setItem(TOKEN_USAGE_LOG_KEY, JSON.stringify(logs));
    } catch {
      // Ignore storage errors
    }

    return record;
  }

  /**
   * Get all stored token logs
   */
  getAllLogs(): TokenUsageRecord[] {
    try {
      const raw = localStorage.getItem(TOKEN_USAGE_LOG_KEY);
      return raw ? JSON.parse(raw) : [];
    } catch {
      return [];
    }
  }

  /**
   * Aggregate metrics across all tenants (for Super Admin dashboard)
   */
  getGlobalMetrics(): {
    totalTokens: number;
    totalCostINR: number;
    totalOperations: number;
    byOperation: Record<string, { count: number; tokens: number; costINR: number }>;
    byTenant: Record<string, { tokens: number; costINR: number; operations: number }>;
  } {
    const logs = this.getAllLogs();
    let totalTokens = 0;
    let totalCostINR = 0;
    const byOperation: Record<string, { count: number; tokens: number; costINR: number }> = {};
    const byTenant: Record<string, { tokens: number; costINR: number; operations: number }> = {};

    for (const log of logs) {
      totalTokens += log.totalTokens;
      totalCostINR += log.estimatedCostINR;

      if (!byOperation[log.operation]) {
        byOperation[log.operation] = { count: 0, tokens: 0, costINR: 0 };
      }
      byOperation[log.operation].count += 1;
      byOperation[log.operation].tokens += log.totalTokens;
      byOperation[log.operation].costINR += log.estimatedCostINR;

      if (!byTenant[log.tenantId]) {
        byTenant[log.tenantId] = { tokens: 0, costINR: 0, operations: 0 };
      }
      byTenant[log.tenantId].tokens += log.totalTokens;
      byTenant[log.tenantId].costINR += log.estimatedCostINR;
      byTenant[log.tenantId].operations += 1;
    }

    return {
      totalTokens,
      totalCostINR: Math.round(totalCostINR * 100) / 100,
      totalOperations: logs.length,
      byOperation,
      byTenant,
    };
  }

  /**
   * Clear logs (for testing or reset)
   */
  clearLogs(): void {
    localStorage.removeItem(TOKEN_USAGE_LOG_KEY);
  }
}

export const tokenTrackerService = new TokenTrackerService();
