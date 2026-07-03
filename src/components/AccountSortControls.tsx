export type AccountSortField = "accountName" | "accountId" | "owner";
export type SortDirection = "asc" | "desc";

const FIELD_OPTIONS: { value: AccountSortField; label: string }[] = [
  { value: "accountName", label: "Account name" },
  { value: "accountId", label: "Account ID" },
  { value: "owner", label: "Owner" },
];

const DIRECTION_OPTIONS: { value: SortDirection; label: string }[] = [
  { value: "asc", label: "A → Z" },
  { value: "desc", label: "Z → A" },
];

const selectClass =
  "rounded-full border border-silver/60 bg-white px-4 py-1.5 text-sm text-prussian-blue focus:border-full-spectrum-blue focus:outline-none";

export function AccountSortControls({
  sortField,
  sortDirection,
  onSortFieldChange,
  onSortDirectionChange,
}: {
  sortField: AccountSortField;
  sortDirection: SortDirection;
  onSortFieldChange: (field: AccountSortField) => void;
  onSortDirectionChange: (direction: SortDirection) => void;
}) {
  return (
    <div className="flex flex-wrap items-center gap-3">
      <label className="flex items-center gap-2 text-sm text-prussian-blue/70">
        Sort by
        <select
          value={sortField}
          onChange={(e) => onSortFieldChange(e.target.value as AccountSortField)}
          className={selectClass}
        >
          {FIELD_OPTIONS.map((option) => (
            <option key={option.value} value={option.value}>
              {option.label}
            </option>
          ))}
        </select>
      </label>
      <label className="flex items-center gap-2 text-sm text-prussian-blue/70">
        Order
        <select
          value={sortDirection}
          onChange={(e) => onSortDirectionChange(e.target.value as SortDirection)}
          className={selectClass}
        >
          {DIRECTION_OPTIONS.map((option) => (
            <option key={option.value} value={option.value}>
              {option.label}
            </option>
          ))}
        </select>
      </label>
    </div>
  );
}
