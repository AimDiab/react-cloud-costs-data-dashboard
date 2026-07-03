export interface RawCostRecord {
  date: string;
  account_name: string;
  account_id: string;
  service: string;
  region: string;
  owner: string | null;
  cost: number | null;
  budget: number;
}

export interface CostRecord {
  date: string;
  accountName: string;
  accountId: string;
  service: string;
  region: string;
  owner: string;
  cost: number | null;
  budget: number;
  costIsExcluded: boolean;
}

export interface AccountSummary {
  accountId: string;
  accountName: string;
  owner: string;
  totalCost: number;
  totalBudget: number;
  variance: number;
  utilizationPct: number;
  recordCount: number;
  excludedRecordCount: number;
}

export interface MonthlyTrendPoint {
  month: string;
  cost: number;
  budget: number;
}

export interface ServiceBreakdown {
  service: string;
  cost: number;
}

export interface NormalizedCostsResponse {
  records: CostRecord[];
  accounts: AccountSummary[];
  totals: {
    totalCost: number;
    totalBudget: number;
    totalVariance: number;
    accountCount: number;
  };
  meta: {
    generatedAt: string;
    recordCount: number;
    excludedRecordCount: number;
  };
}
