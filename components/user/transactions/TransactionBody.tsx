"use client";

import { useMemo, useState } from "react";
import { Fuel, Plus } from "lucide-react";
import { formatCurrency } from "@/lib/helpers/help";
import TransactionDetails from "./TransactionDetails";
import type { ReceiptTransaction } from "@/lib/helpers/receipt";
import type { WalletTransaction } from "@/lib/server/wallet";

interface TransactionBodyProps {
  transactions: WalletTransaction[];
  errorMessage?: string;
}

function mapStatus(
  status?: string,
): "successful" | "pending" | "failed" {
  const normalized = (status || "").toLowerCase();
  if (normalized === "pending") return "pending";
  if (normalized === "failed") return "failed";
  return "successful";
}

const TransactionBody = ({
  transactions,
  errorMessage,
}: TransactionBodyProps) => {
  const [selectedTxn, setSelectedTxn] = useState<
    (ReceiptTransaction & { amt: number }) | null
  >(null);

  const groupedHistory = useMemo(() => {
    const groups = new Map<
      string,
      {
        date: string;
        receiptDate: string;
        items: WalletTransaction[];
      }
    >();

    for (const txn of transactions) {
      const isoSource = txn.createdAt || txn.date || new Date().toISOString();
      const parsed = new Date(isoSource);
      const isValidDate = !Number.isNaN(parsed.getTime());
      const receiptDate = isValidDate
        ? parsed.toISOString().slice(0, 10)
        : isoSource;
      const displayDate = isValidDate
        ? parsed.toLocaleDateString("en-US", {
            month: "short",
            day: "numeric",
            year: "numeric",
          })
        : isoSource;

      const existing = groups.get(receiptDate);
      if (existing) {
        existing.items.push(txn);
      } else {
        groups.set(receiptDate, {
          date: displayDate,
          receiptDate,
          items: [txn],
        });
      }
    }

    return Array.from(groups.values());
  }, [transactions]);

  if (errorMessage) {
    return (
      <div className="md:p-4">
        <p className="rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-error">
          {errorMessage}
        </p>
      </div>
    );
  }

  if (groupedHistory.length === 0) {
    return (
      <div className="md:p-4">
        <p className="rounded-xl border border-gray-200 bg-white p-6 text-center text-sm text-grey-800 md:text-base">
          No transactions yet. Fund your wallet or place an order to see your
          history here.
        </p>
      </div>
    );
  }

  return (
    <div className="md:p-4">
      {groupedHistory.map(({ date, receiptDate, items }) => (
        <div className="mt-6 md:mt-4 md:p-4" key={receiptDate}>
          <h4 className="border-b pb-2 font-medium text-black md:pb-4 md:text-2xl">
            {date}
          </h4>
          <ul className="flex flex-col">
            {items.map((txn, idx) => {
              const isCredit = (txn.type || "").toLowerCase() === "credit";
              const tnxType = isCredit ? "Account Top-up" : "Fuel Purchase";
              const title =
                txn.title ||
                txn.description ||
                (isCredit ? "Wallet Top-up" : "FuelTap Order");
              const id = txn._id || txn.id || `${receiptDate}-${idx}`;

              return (
                <li
                  onClick={() => {
                    setSelectedTxn({
                      id,
                      tnxType,
                      title,
                      amt: txn.amount,
                      date: receiptDate,
                      paymentStatus: mapStatus(txn.status),
                      paymentMethod:
                        txn.paymentMethod ||
                        (isCredit ? "Paystack" : "FuelTap Wallet"),
                      paymentReference: txn.reference || `FT-${id}`,
                      walletCredit: isCredit ? txn.amount : undefined,
                    });
                  }}
                  className="border-neutra-500 flex cursor-pointer items-center justify-between border-b p-3 transition-colors hover:bg-gray-50 md:px-2 md:py-4"
                  key={id}
                >
                  <div className="flex items-center gap-2">
                    {isCredit ? (
                      <span className="rounded-full bg-green-50 p-2">
                        <Plus className="text-green-400 md:text-xl" />
                      </span>
                    ) : (
                      <span className="rounded-full bg-red-50 p-2">
                        <Fuel className="text-error md:text-xl" />
                      </span>
                    )}

                    <div className="space-y-2">
                      <h4 className="text-lg-medium text-grey-800 max-sm:text-[16px]!">
                        {tnxType}
                      </h4>
                      <h6
                        className={`${isCredit ? "text-green-400" : "text-error"} text-lg-regular max-sm:text-[12px]!`}
                      >
                        {title}
                      </h6>
                    </div>
                  </div>

                  <h5
                    className={`${isCredit ? "text-green-500" : "text-error"} text-xl-regular font-medium max-sm:text-[16px]!`}
                  >
                    {formatCurrency(txn.amount)}
                  </h5>
                </li>
              );
            })}
          </ul>
        </div>
      ))}

      {selectedTxn && (
        <TransactionDetails
          transaction={selectedTxn}
          onClose={() => setSelectedTxn(null)}
        />
      )}
    </div>
  );
};

export default TransactionBody;
