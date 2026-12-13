import CashOverview from "@/components/user/dashboard/CashOverview";
import TransactionBody from "@/components/user/transactions/TransactionBody";
import { buttonVariants } from "@/components/ui/button";
import {
  getWalletBalance,
  getWalletTransactions,
  verifyWalletDeposit,
} from "@/lib/server/wallet";
import { KeyRound, Landmark } from "lucide-react";
import { Metadata } from "next";
import Link from "next/link";

export const metadata: Metadata = {
  title: "Wallet",
  description: "Manage your FuelTap wallet balance and transactions",
};

export default async function WalletPage({
  searchParams,
}: {
  searchParams: Promise<{ reference?: string; trxref?: string }>;
}) {
  const params = await searchParams;
  const reference = params.reference || params.trxref;
  if (reference) {
    await verifyWalletDeposit(reference);
  }

  const [balanceRes, txRes] = await Promise.all([
    getWalletBalance(),
    getWalletTransactions({ page: 1, limit: 10 }),
  ]);

  const balance = balanceRes.data?.balance ?? 0;
  const rawList = txRes.data?.transactions ?? txRes.data?.data ?? [];
  const transactions = Array.isArray(rawList) ? rawList : [];

  return (
    <section className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-medium text-blue-600 md:text-4xl">
            Wallet
          </h1>
          <p className="text-grey-800 mt-1 text-sm md:text-base">
            Fund your wallet, manage your bank account, and track transactions.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <Link
            href="/user/link-bank"
            className={`${buttonVariants({ variant: "outline" })} rounded-full border-primary text-primary`}
          >
            <Landmark size={16} />
            <span>Link Bank</span>
          </Link>
          <Link
            href="/user/set-pin"
            className={`${buttonVariants({ variant: "outline" })} rounded-full border-primary text-primary`}
          >
            <KeyRound size={16} />
            <span>Set PIN</span>
          </Link>
        </div>
      </div>

      <div className="max-w-xl">
        <CashOverview balance={balance} />
      </div>

      <div>
        <div className="mb-2 flex items-center justify-between">
          <h2 className="text-lg font-semibold text-black md:text-xl">
            Recent Transactions
          </h2>
          <Link
            href="/user/transaction-history"
            className="text-sm font-medium text-primary hover:underline"
          >
            View all
          </Link>
        </div>

        <TransactionBody
          transactions={transactions}
          errorMessage={txRes.success ? undefined : txRes.message}
        />
      </div>
    </section>
  );
}
