import type {
  AccountSummary,
  CostRecord,
  MonthlyTrendPoint,
  NormalizedCostsResponse,
  RawCostRecord,
  ServiceBreakdown,
} from "./types";

/**
 * Cost normalization policy (source data has intentional quality issues):
 * - null cost: excluded from every aggregate/total (flagged costIsExcluded), but the
 *   record is kept so the UI can show "no data" instead of silently dropping the row.
 * - negative cost: preserved and INCLUDED in totals — treated as a legitimate
 *   credit/refund, not bad data.
 */

const ISO_DATE = /^\d{4}-\d{2}-\d{2}$/;
const US_DATE = /^(\d{2})\/(\d{2})\/(\d{4})$/;

export function parseDate(raw: string): string {
  if (ISO_DATE.test(raw)) return raw;
  const match = US_DATE.exec(raw);
  if (match) {
    const [, month, day, year] = match;
    return `${year}-${month}-${day}`;
  }
  throw new Error(`Unrecognized date format: ${raw}`);
}

export function normalizeOwner(owner: string | null): string {
  return owner ?? "Unknown";
}

export function normalizeCost(cost: number | null): {
  cost: number | null;
  excluded: boolean;
} {
  if (cost === null) return { cost: null, excluded: true };
  return { cost, excluded: false };
}

/**
 * Dedupe on full-row equality (date + every field), not just the
 * (date, account, service, region) business key. Rows that share that business
 * key but differ in cost/owner are distinct line items (e.g. a same-month credit
 * adjustment, or a late-arriving charge) and must both survive so aggregation
 * sums them — only rows that are byte-for-byte re-ingestions of the same record
 * (down to account_name typos) collapse.
 */
function recordKey(r: RawCostRecord): string {
  return [
    parseDate(r.date),
    r.account_id,
    r.service,
    r.region,
    r.owner,
    r.cost,
    r.budget,
  ].join("|");
}

export function dedupeRecords(records: RawCostRecord[]): RawCostRecord[] {
  const seen = new Set<string>();
  const result: RawCostRecord[] = [];
  for (const record of records) {
    const key = recordKey(record);
    if (seen.has(key)) continue;
    seen.add(key);
    result.push(record);
  }
  return result;
}

export function canonicalizeAccountNames(
  records: RawCostRecord[]
): Map<string, string> {
  const counts = new Map<string, Map<string, number>>();
  for (const { account_id, account_name } of records) {
    if (!counts.has(account_id)) counts.set(account_id, new Map());
    const nameCounts = counts.get(account_id)!;
    nameCounts.set(account_name, (nameCounts.get(account_name) ?? 0) + 1);
  }

  const canonical = new Map<string, string>();
  for (const [accountId, nameCounts] of counts) {
    let bestName = "";
    let bestCount = -1;
    for (const [name, count] of nameCounts) {
      if (count > bestCount) {
        bestName = name;
        bestCount = count;
      }
    }
    canonical.set(accountId, bestName);
  }
  return canonical;
}

export function normalizeCostRecords(raw: RawCostRecord[]): CostRecord[] {
  const deduped = dedupeRecords(raw);
  const canonicalNames = canonicalizeAccountNames(deduped);

  return deduped.map((record) => {
    const { cost, excluded } = normalizeCost(record.cost);
    return {
      date: parseDate(record.date),
      accountId: record.account_id,
      accountName: canonicalNames.get(record.account_id) ?? record.account_name,
      service: record.service,
      region: record.region,
      owner: normalizeOwner(record.owner),
      cost,
      budget: record.budget,
      costIsExcluded: excluded,
    };
  });
}

export function computeAccountSummaries(
  records: CostRecord[]
): AccountSummary[] {
  const byAccount = new Map<string, CostRecord[]>();
  for (const record of records) {
    if (!byAccount.has(record.accountId)) byAccount.set(record.accountId, []);
    byAccount.get(record.accountId)!.push(record);
  }

  const summaries: AccountSummary[] = [];
  for (const [accountId, accountRecords] of byAccount) {
    const totalCost = accountRecords.reduce(
      (sum, r) => sum + (r.costIsExcluded ? 0 : (r.cost ?? 0)),
      0
    );
    const totalBudget = accountRecords.reduce((sum, r) => sum + r.budget, 0);
    const excludedRecordCount = accountRecords.filter(
      (r) => r.costIsExcluded
    ).length;

    summaries.push({
      accountId,
      accountName: accountRecords[0].accountName,
      owner: accountRecords[0].owner,
      totalCost,
      totalBudget,
      variance: totalCost - totalBudget,
      utilizationPct: totalBudget === 0 ? 0 : (totalCost / totalBudget) * 100,
      recordCount: accountRecords.length,
      excludedRecordCount,
    });
  }

  return summaries.sort((a, b) => a.accountName.localeCompare(b.accountName));
}

export function computeTotals(
  accounts: AccountSummary[]
): NormalizedCostsResponse["totals"] {
  return {
    totalCost: accounts.reduce((sum, a) => sum + a.totalCost, 0),
    totalBudget: accounts.reduce((sum, a) => sum + a.totalBudget, 0),
    totalVariance: accounts.reduce((sum, a) => sum + a.variance, 0),
    accountCount: accounts.length,
  };
}

export function computeMonthlyTrend(
  records: CostRecord[],
  accountId: string
): MonthlyTrendPoint[] {
  const byMonth = new Map<string, { cost: number; budget: number }>();
  for (const record of records) {
    if (record.accountId !== accountId) continue;
    const bucket = byMonth.get(record.date) ?? { cost: 0, budget: 0 };
    bucket.cost += record.costIsExcluded ? 0 : (record.cost ?? 0);
    bucket.budget += record.budget;
    byMonth.set(record.date, bucket);
  }

  return Array.from(byMonth.entries())
    .map(([month, totals]) => ({ month, ...totals }))
    .sort((a, b) => a.month.localeCompare(b.month));
}

export function computeServiceBreakdown(
  records: CostRecord[],
  accountId: string
): ServiceBreakdown[] {
  const byService = new Map<string, number>();
  for (const record of records) {
    if (record.accountId !== accountId) continue;
    const cost = record.costIsExcluded ? 0 : (record.cost ?? 0);
    byService.set(record.service, (byService.get(record.service) ?? 0) + cost);
  }

  return Array.from(byService.entries())
    .map(([service, cost]) => ({ service, cost }))
    .sort((a, b) => b.cost - a.cost);
}

export function buildNormalizedResponse(
  raw: RawCostRecord[]
): NormalizedCostsResponse {
  const records = normalizeCostRecords(raw);
  const accounts = computeAccountSummaries(records);
  const totals = computeTotals(accounts);
  const excludedRecordCount = records.filter((r) => r.costIsExcluded).length;

  return {
    records,
    accounts,
    totals,
    meta: {
      generatedAt: new Date().toISOString(),
      recordCount: records.length,
      excludedRecordCount,
    },
  };
}
