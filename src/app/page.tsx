import { AccountListClient } from "@/components/AccountListClient";

export default function Home() {
  return (
    <div className="mx-auto w-full max-w-5xl px-6 py-12">
      <p className="text-xs font-semibold uppercase tracking-wide text-prussian-blue/50">
        Cost overview
      </p>
      <h1 className="mt-2 text-4xl font-extrabold tracking-tight text-full-spectrum-blue sm:text-5xl">
        Cloud Costs Dashboard
      </h1>
      <p className="mt-3 max-w-xl text-base text-prussian-blue/70">
        Select an account to view its cost details.
      </p>
      <div className="mt-8">
        <AccountListClient />
      </div>
    </div>
  );
}
