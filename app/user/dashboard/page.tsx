import Dashboard from "@/components/user/dashboard/Dashboard";
import { getOrderHistory } from "@/lib/server/orders";
import { getWalletBalance, verifyWalletDeposit } from "@/lib/server/wallet";
import { Metadata } from "next";

export const metadata: Metadata = {
  title: "Dashboard",
};

export default async function DashboardPage({
  searchParams,
}: {
  searchParams: Promise<{ reference?: string; trxref?: string }>;
}) {
  const params = await searchParams;
  const reference = params.reference || params.trxref;
  if (reference) {
    await verifyWalletDeposit(reference);
  }

  const [balanceRes, ordersRes] = await Promise.all([
    getWalletBalance(),
    getOrderHistory({ page: 1, limit: 50 }),
  ]);

  return (
    <Dashboard
      balance={balanceRes.data?.balance ?? 0}
      orders={ordersRes.orders}
    />
  );
}
