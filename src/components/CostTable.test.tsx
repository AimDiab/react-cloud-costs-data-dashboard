import { render, screen } from "@testing-library/react";
import { CostTable } from "./CostTable";
import type { CostRecord } from "@/lib/types";

function record(overrides: Partial<CostRecord>): CostRecord {
  return {
    date: "2026-01-01",
    accountName: "Widget Factory",
    accountId: "999999999999",
    service: "EC2",
    region: "us-east-1",
    owner: "Alex Rivera",
    cost: 500,
    budget: 600,
    costIsExcluded: false,
    ...overrides,
  };
}

describe("CostTable", () => {
  it("highlights a row whose cost exceeds its budget", () => {
    render(
      <CostTable
        records={[
          record({ service: "EC2", cost: 900, budget: 600 }),
          record({ service: "S3", cost: 300, budget: 600 }),
        ]}
      />
    );

    const overBudgetRow = screen.getByText("EC2").closest("tr");
    const withinBudgetRow = screen.getByText("S3").closest("tr");

    expect(overBudgetRow).toHaveClass("bg-yellow-100");
    expect(withinBudgetRow).not.toHaveClass("bg-yellow-100");
  });

  it("displays a null (excluded) cost as $0 and does not highlight the row", () => {
    render(
      <CostTable
        records={[
          record({
            service: "SageMaker",
            cost: null,
            budget: 100,
            costIsExcluded: true,
          }),
        ]}
      />
    );

    const row = screen.getByText("SageMaker").closest("tr");
    expect(row).not.toHaveClass("bg-yellow-100");
    expect(row).toHaveTextContent("$0");
  });
});
