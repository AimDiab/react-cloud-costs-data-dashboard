export function EmptyState({
  title,
  description,
}: {
  title: string;
  description?: string;
}) {
  return (
    <div className="flex flex-col items-center gap-2 rounded-lg border border-dashed border-silver bg-parchment/40 px-6 py-16 text-center">
      <p className="text-sm font-medium text-prussian-blue">{title}</p>
      {description && (
        <p className="max-w-sm text-sm text-prussian-blue/60">{description}</p>
      )}
    </div>
  );
}
