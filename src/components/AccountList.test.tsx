import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { AccountList } from "./AccountList";
import type { AccountSummary } from "@/lib/types";

function account(overrides: Partial<AccountSummary>): AccountSummary {
  return {
    accountId: "999999999999",
    accountName: "Widget Factory",
    owner: "Alex Rivera",
    totalCost: 1000,
    totalBudget: 1200,
    variance: -200,
    utilizationPct: 83.3,
    recordCount: 4,
    excludedRecordCount: 0,
    ...overrides,
  };
}

const accounts = [
  account({ accountId: "3", accountName: "Bravo", owner: "Casey" }),
  account({ accountId: "1", accountName: "Alpha", owner: "Bailey" }),
  account({ accountId: "2", accountName: "Charlie", owner: "Alex" }),
];

function cardOrder() {
  return screen.getAllByRole("link").map((link) => link.textContent);
}

describe("AccountList", () => {
  it("renders a card per account", () => {
    render(<AccountList accounts={[account({})]} />);
    expect(screen.getByText("Widget Factory")).toBeInTheDocument();
    expect(screen.getByText("Alex Rivera")).toBeInTheDocument();
  });

  it("renders an empty state when there are no accounts", () => {
    render(<AccountList accounts={[]} />);
    expect(screen.getByText("No accounts found")).toBeInTheDocument();
  });

  it("sorts by account name ascending by default", () => {
    render(<AccountList accounts={accounts} />);
    const order = cardOrder();
    expect(order[0]).toContain("Alpha");
    expect(order[1]).toContain("Bravo");
    expect(order[2]).toContain("Charlie");
  });

  it("re-sorts when the field and direction controls change", async () => {
    const user = userEvent.setup();
    render(<AccountList accounts={accounts} />);

    await user.selectOptions(screen.getByLabelText("Sort by"), "owner");
    let order = cardOrder();
    expect(order[0]).toContain("Alex");
    expect(order[1]).toContain("Bailey");
    expect(order[2]).toContain("Casey");

    await user.selectOptions(screen.getByLabelText("Order"), "desc");
    order = cardOrder();
    expect(order[0]).toContain("Casey");
    expect(order[1]).toContain("Bailey");
    expect(order[2]).toContain("Alex");
  });
});
