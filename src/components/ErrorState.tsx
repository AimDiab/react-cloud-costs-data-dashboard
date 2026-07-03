export function ErrorState({
  message,
  onRetry,
}: {
  message: string;
  onRetry?: () => void;
}) {
  return (
    <div
      role="alert"
      className="flex flex-col items-center gap-3 rounded-lg border border-red-300 bg-red-50 px-6 py-16 text-center"
    >
      <p className="text-sm font-medium text-red-800">Something went wrong</p>
      <p className="text-sm text-red-700">{message}</p>
      {onRetry && (
        <button
          type="button"
          onClick={onRetry}
          className="mt-2 rounded-full bg-full-spectrum-blue px-5 py-2 text-sm font-medium text-white transition-colors hover:bg-digital-blue"
        >
          Try again
        </button>
      )}
    </div>
  );
}
