import { render, screen } from "@testing-library/react";
import { KpiCard } from "./KpiCard";

describe("KpiCard", () => {
  it("renders the label, value, and sublabel", () => {
    render(
      <KpiCard label="Total cost" value="$1,234" sublabel="vs. $1,500 budget" />
    );
    expect(screen.getByText("Total cost")).toBeInTheDocument();
    expect(screen.getByText("$1,234")).toBeInTheDocument();
    expect(screen.getByText("vs. $1,500 budget")).toBeInTheDocument();
  });

  it("omits the sublabel when not provided", () => {
    render(<KpiCard label="Utilization" value="87%" />);
    expect(screen.getByText("Utilization")).toBeInTheDocument();
    expect(screen.getByText("87%")).toBeInTheDocument();
  });
});
