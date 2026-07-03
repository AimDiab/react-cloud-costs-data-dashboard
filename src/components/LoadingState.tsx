export function LoadingState({ label = "Loading…" }: { label?: string }) {
  return (
    <div
      role="status"
      className="flex flex-col items-center justify-center gap-3 rounded-lg border border-silver/60 bg-parchment/40 px-6 py-16 text-prussian-blue/70"
    >
      <div className="h-8 w-8 animate-spin rounded-full border-2 border-silver border-t-full-spectrum-blue" />
      <p className="text-sm">{label}</p>
    </div>
  );
}
