import { AccountDetailClient } from "@/components/AccountDetailClient";

export default async function AccountDetailPage({
  params,
}: {
  params: Promise<{ accountId: string }>;
}) {
  const { accountId } = await params;

  return (
    <div className="mx-auto w-full max-w-5xl px-6 py-12">
      <AccountDetailClient accountId={accountId} />
    </div>
  );
}
