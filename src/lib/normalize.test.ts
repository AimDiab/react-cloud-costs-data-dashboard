import {
  buildNormalizedResponse,
  canonicalizeAccountNames,
  computeAccountSummaries,
  computeMonthlyTrend,
  computeServiceBreakdown,
  computeTotals,
  dedupeRecords,
  normalizeCost,
  normalizeCostRecords,
  normalizeOwner,
  parseDate,
} from "./normalize";
import type { RawCostRecord } from "./types";

function record(overrides: Partial<RawCostRecord>): RawCostRecord {
  return {
    date: "2026-01-01",
    account_name: "Widget Factory",
    account_id: "999999999999",
    service: "EC2",
    region: "us-east-1",
    owner: "Alex Rivera",
    cost: 1000,
    budget: 1200,
    ...overrides,
  };
}

describe("parseDate", () => {
  it("passes through ISO dates unchanged", () => {
    expect(parseDate("2026-06-01")).toBe("2026-06-01");
  });

  it("converts MM/DD/YYYY to ISO", () => {
    expect(parseDate("06/01/2026")).toBe("2026-06-01");
  });

  it("throws on unrecognized formats", () => {
    expect(() => parseDate("June 1 2026")).toThrow();
  });
});

describe("normalizeOwner", () => {
  it("passes through a real owner", () => {
    expect(normalizeOwner("Jordan Lee")).toBe("Jordan Lee");
  });

  it("maps null to Unknown", () => {
    expect(normalizeOwner(null)).toBe("Unknown");
  });
});

describe("normalizeCost", () => {
  it("preserves a positive cost as not excluded", () => {
    expect(normalizeCost(500)).toEqual({ cost: 500, excluded: false });
  });

  it("preserves negative cost and includes it (credit/refund)", () => {
    expect(normalizeCost(-1200)).toEqual({ cost: -1200, excluded: false });
  });

  it("flags null cost as excluded from aggregates", () => {
    expect(normalizeCost(null)).toEqual({ cost: null, excluded: true });
  });
});

describe("dedupeRecords", () => {
  it("collapses byte-for-byte duplicate rows", () => {
    const a = record({ date: "2026-03-01", service: "RDS", cost: 25400 });
    const result = dedupeRecords([a, { ...a }]);
    expect(result).toHaveLength(1);
  });

  it("collapses duplicates that differ only by an account_name typo", () => {
    const a = record({ date: "2026-04-01", cost: 52800 });
    const typoTwin = { ...a, account_name: "Widgt Factory" };
    const result = dedupeRecords([a, typoTwin]);
    expect(result).toHaveLength(1);
  });

  it("keeps rows that share the business key but differ in cost (e.g. a credit adjustment)", () => {
    const base = record({ date: "2026-06-01", cost: 56200 });
    const credit = record({ date: "2026-06-01", cost: -1200 });
    const result = dedupeRecords([base, credit]);
    expect(result).toHaveLength(2);
  });

  it("keeps rows that share the business key but differ in owner", () => {
    const base = record({
      date: "2026-06-01",
      service: "CloudFront",
      owner: "Jordan Lee",
      cost: 12400,
    });
    const unattributed = record({
      date: "2026-06-01",
      service: "CloudFront",
      owner: null,
      cost: 12100,
    });
    const result = dedupeRecords([base, unattributed]);
    expect(result).toHaveLength(2);
  });
});

describe("canonicalizeAccountNames", () => {
  it("picks the majority spelling per account_id", () => {
    const records = [
      record({ account_name: "Widget Factory" }),
      record({ account_name: "Widget Factory" }),
      record({ account_name: "Widgt Factory" }),
    ];
    const canonical = canonicalizeAccountNames(records);
    expect(canonical.get("999999999999")).toBe("Widget Factory");
  });
});

describe("normalizeCostRecords (full pipeline on small fixtures)", () => {
  it("normalizes dates, names, owners, and dedupes", () => {
    const raw: RawCostRecord[] = [
      record({ date: "06/01/2026", account_name: "Widgt Factory" }),
      record({ date: "2026-02-01", account_name: "Widget Factory" }),
      record({ date: "2026-03-01", account_name: "Widget Factory", owner: null }),
    ];
    const result = normalizeCostRecords(raw);
    expect(result).toHaveLength(3);
    expect(result[0].date).toBe("2026-06-01");
    expect(result[0].accountName).toBe("Widget Factory");
    expect(result[2].owner).toBe("Unknown");
  });
});

describe("computeAccountSummaries / computeTotals", () => {
  it("excludes null-cost rows from totals but includes negative cost", () => {
    const raw: RawCostRecord[] = [
      record({ cost: 1000, budget: 1200 }),
      record({ cost: null, budget: 500 }),
      record({ cost: -200, budget: 800 }),
    ];
    const records = normalizeCostRecords(raw);
    const [summary] = computeAccountSummaries(records);
    expect(summary.totalCost).toBe(800); // 1000 + -200, null excluded
    expect(summary.totalBudget).toBe(2500); // all budgets counted
    expect(summary.excludedRecordCount).toBe(1);

    const totals = computeTotals([summary]);
    expect(totals.totalCost).toBe(800);
    expect(totals.accountCount).toBe(1);
  });
});

describe("computeMonthlyTrend / computeServiceBreakdown", () => {
  const raw: RawCostRecord[] = [
    record({ date: "2026-01-01", service: "EC2", cost: 100 }),
    record({ date: "2026-01-01", service: "S3", cost: 50 }),
    record({ date: "2026-02-01", service: "EC2", cost: 120 }),
  ];
  const records = normalizeCostRecords(raw);

  it("sums cost/budget per month for the given account, sorted chronologically", () => {
    const trend = computeMonthlyTrend(records, "999999999999");
    expect(trend.map((t) => t.month)).toEqual(["2026-01-01", "2026-02-01"]);
    expect(trend[0].cost).toBe(150);
  });

  it("sums cost per service for the given account, descending", () => {
    const breakdown = computeServiceBreakdown(records, "999999999999");
    expect(breakdown[0]).toEqual({ service: "EC2", cost: 220 });
    expect(breakdown[1]).toEqual({ service: "S3", cost: 50 });
  });
});

describe("buildNormalizedResponse", () => {
  it("returns zeroed accounts/totals for an empty input", () => {
    const response = buildNormalizedResponse([]);
    expect(response.records).toHaveLength(0);
    expect(response.accounts).toHaveLength(0);
    expect(response.totals).toEqual({
      totalCost: 0,
      totalBudget: 0,
      totalVariance: 0,
      accountCount: 0,
    });
  });

  it("dedupes, canonicalizes, and aggregates a small multi-account fixture", () => {
    const raw: RawCostRecord[] = [
      record({
        date: "2026-01-01",
        account_id: "111111111111",
        account_name: "North Star",
        service: "EC2",
        cost: 500,
        budget: 600,
      }),
      // exact duplicate of the row above
      record({
        date: "2026-01-01",
        account_id: "111111111111",
        account_name: "North Star",
        service: "EC2",
        cost: 500,
        budget: 600,
      }),
      record({
        date: "2026-01-01",
        account_id: "222222222222",
        account_name: "Blue Harbor",
        service: "S3",
        cost: null,
        budget: 200,
      }),
      record({
        date: "06/01/2026",
        account_id: "222222222222",
        account_name: "Blue Harbor",
        service: "S3",
        owner: null,
        cost: -50,
        budget: 200,
      }),
    ];

    const response = buildNormalizedResponse(raw);
    expect(response.records).toHaveLength(3); // one exact dup collapsed
    expect(response.accounts).toHaveLength(2);

    const northStar = response.accounts.find((a) => a.accountId === "111111111111");
    expect(northStar?.totalCost).toBe(500);

    const blueHarbor = response.accounts.find((a) => a.accountId === "222222222222");
    expect(blueHarbor?.totalCost).toBe(-50); // null excluded, negative included
    expect(blueHarbor?.excludedRecordCount).toBe(1);
    expect(response.totals.accountCount).toBe(2);
  });
});
