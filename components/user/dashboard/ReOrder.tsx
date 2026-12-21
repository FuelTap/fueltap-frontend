import { formatCurrency } from "@/lib/helpers/help";
import type { CustomerOrderRecord } from "@/lib/server/orders";
import Link from "next/link";
import { formatOrderSummary } from "./DashboardOptionsSection";

const ReOrder = ({ order }: { order?: CustomerOrderRecord }) => {
  if (!order) {
    return (
      <div className="bg-neutra-400 py-5 px-4 border border-grey-200 rounded-2xl flex items-center justify-between gap-4">
        <p className="text-sm text-grey-800">
          Your past orders will appear here for quick reordering.
        </p>
        <Link
          href={"/user/order"}
          className="rounded-[999px] p-4 h-10 font-semibold bg-neutral-400 text-xs border-secondary border text-secondary flex items-center justify-center shrink-0"
        >
          Order Now
        </Link>
      </div>
    );
  }

  const summary = formatOrderSummary(order);

  return (
    <div className="bg-neutra-400 py-5 px-4 border border-grey-200 rounded-2xl flex flex-col lg:flex-row lg:items-center lg:justify-between">
      <div className="flex items-center gap-4 mb-5 lg:mb-0">
        <ul className="space-y-1.5">
          <li>
            <span className="text-sm lg:text-base text-black font-medium">
              {summary.stationName}
            </span>
          </li>
          <li>
            <span className="text-sm lg:text-base text-black font-medium">
              <span className="text-base lg:text-lg">
                {summary.quantity > 0 ? `${summary.quantity}L ` : ""}
              </span>
              <span className="text-accent text-sm">{summary.fuelLabel}</span> ·{" "}
              <span className="text-green-600">
                {formatCurrency(summary.totalAmount)}
              </span>
            </span>
          </li>
        </ul>
      </div>

      <Link
        href={"/user/order"}
        className="rounded-[999px] p-4 h-10 font-semibold bg-neutral-400 text-xs border-secondary border text-secondary flex items-center justify-center gap-2 shrink-0"
      >
        Reorder
      </Link>
    </div>
  );
};

export default ReOrder;
