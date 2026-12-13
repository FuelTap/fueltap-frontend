import TransactionBody from "@/components/user/transactions/TransactionBody";
import TransactionHeader from "@/components/user/transactions/TransactionHeader";
import { getWalletTransactions } from "@/lib/server/wallet";

const TransactionHxPage = async () => {
  const res = await getWalletTransactions({ page: 1, limit: 20 });
  const rawList = res.data?.transactions ?? res.data?.data ?? [];
  const transactions = Array.isArray(rawList) ? rawList : [];

  return (
    <div>
      <TransactionHeader />

      <TransactionBody
        transactions={transactions}
        errorMessage={res.success ? undefined : res.message}
      />
    </div>
  );
};

export default TransactionHxPage;
