export type KpiTone = "default" | "positive" | "negative";

const TONE_VALUE_CLASS: Record<KpiTone, string> = {
  default: "text-prussian-blue",
  positive: "text-emerald-700",
  negative: "text-red-700",
};

export function KpiCard({
  label,
  value,
  sublabel,
  tone = "default",
}: {
  label: string;
  value: string;
  sublabel?: string;
  tone?: KpiTone;
}) {
  return (
    <div className="rounded-lg border border-silver/60 bg-white px-5 py-4 shadow-sm">
      <p className="text-xs font-medium uppercase tracking-wide text-prussian-blue/60">
        {label}
      </p>
      <p className={`mt-1 text-2xl font-semibold ${TONE_VALUE_CLASS[tone]}`}>
        {value}
      </p>
      {sublabel && (
        <p className="mt-1 text-xs text-prussian-blue/50">{sublabel}</p>
      )}
    </div>
  );
}
