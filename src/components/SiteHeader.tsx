import Link from "next/link";

export function SiteHeader() {
  return (
    <header>
      <div className="bg-prussian-blue px-6 py-1.5 text-center text-xs font-medium uppercase tracking-wide text-white/80 sm:text-left">
        FinOps Dashboard
      </div>
      <div className="border-b border-silver/60 bg-white px-6 py-4">
        <Link href="/" className="inline-flex items-center gap-2">
          <span className="h-0 w-0 border-y-[7px] border-l-[10px] border-y-transparent border-l-full-spectrum-blue" />
          <span className="text-lg font-bold text-prussian-blue">
            Cloud Costs
          </span>
        </Link>
      </div>
    </header>
  );
}
