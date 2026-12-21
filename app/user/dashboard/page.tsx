import Dashboard from "@/components/user/dashboard/Dashboard";
import { getOrderHistory } from "@/lib/server/orders";
import { getFuelPrices } from "@/lib/server/prices";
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

  const [balanceRes, ordersRes, pricesRes] = await Promise.all([
    getWalletBalance(),
    getOrderHistory({ page: 1, limit: 50 }),
    getFuelPrices(),
  ]);

  const bestPrices = pricesRes.success
    ? pricesRes.suppliers
        .filter((s) => s.status === "available")
        .sort((a, b) => a.pricePerLitre - b.pricePerLitre)
        .slice(0, 2)
    : [];

  return (
    <Dashboard
      balance={balanceRes.data?.balance ?? 0}
      orders={ordersRes.orders}
      bestPrices={bestPrices}
    />
  );
}
