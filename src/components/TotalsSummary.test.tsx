import { render, screen } from "@testing-library/react";
import { TotalsSummary } from "./TotalsSummary";

describe("TotalsSummary", () => {
  it("renders a card for each total", () => {
    render(
      <TotalsSummary
        totals={{
          totalCost: 12000,
          totalBudget: 15000,
          totalVariance: -3000,
          accountCount: 5,
        }}
      />
    );
    expect(screen.getByText("Total cost")).toBeInTheDocument();
    expect(screen.getByText("$12,000")).toBeInTheDocument();
    expect(screen.getByText("Total budget")).toBeInTheDocument();
    expect(screen.getByText("$15,000")).toBeInTheDocument();
    expect(screen.getByText("Total variance")).toBeInTheDocument();
    expect(screen.getByText("-$3,000")).toBeInTheDocument();
    expect(screen.getByText("Accounts")).toBeInTheDocument();
    expect(screen.getByText("5")).toBeInTheDocument();
  });
});
