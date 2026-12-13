import { formatCurrency } from "@/lib/helpers/help";
import type { CustomerOrderRecord } from "@/lib/server/orders";
import { LocateFixed, MapPinHouse } from "lucide-react";
import Link from "next/link";
import { formatOrderSummary } from "./DashboardOptionsSection";

const ActiveOrderDashboard = ({ order }: { order?: CustomerOrderRecord }) => {
  if (!order) {
    return (
      <div className="bg-neutral-400 py-5 px-4 border border-grey-200 rounded-2xl flex items-center justify-between gap-4">
        <p className="text-sm text-grey-800">No active deliveries right now.</p>
        <Link
          href="/user/order"
          className="rounded-[999px] px-4 h-9 text-xs font-semibold bg-primary text-white flex items-center justify-center shrink-0"
        >
          Order Fuel
        </Link>
      </div>
    );
  }

  const summary = formatOrderSummary(order);

  return (
    <div className="bg-secondary py-5 px-4 border border-grey-200 rounded-2xl flex flex-col lg:flex-row lg:items-center lg:justify-between">
      <div className="flex items-center gap-4 mb-5 lg:mb-0">
        <MapPinHouse className="text-white shrink-0" size={24} />
        <ul className="space-y-1.5">
          <li>
            <span className="text-xs text-neutral-400 md:text-sm">
              Station:{" "}
            </span>
            <span className="text-sm lg:text-base text-white font-medium">
              {summary.stationName}
            </span>
          </li>
          <li>
            <span className="text-xs text-neutral-400 lg:text-sm">
              Amount:{" "}
            </span>
            <span className="text-sm lg:text-base text-white font-medium">
              <span className="text-base lg:text-lg">
                {summary.quantity > 0 ? `${summary.quantity}L ` : ""}
              </span>
              {summary.fuelLabel} ·{" "}
              <span>{formatCurrency(summary.totalAmount)}</span>
            </span>
          </li>
          <li>
            <span className="text-xs text-neutral-400 md:text-sm">
              Delivery Address:{" "}
            </span>
            <span className="text-sm lg:text-base text-white font-medium">
              {summary.deliveryAddress}
            </span>
          </li>
        </ul>
      </div>

      <Link
        href={"/user/orders?time=Active"}
        className="rounded-[999px] p-3 h-10 font-semibold bg-neutral-400 text-xs text-secondary flex items-center justify-center gap-2 group shrink-0"
      >
        <span>Track Delivery</span>
        <LocateFixed className="transform transition-transform duration-500 ease-in-out group-hover:rotate-180" />
      </Link>
    </div>
  );
};

export default ActiveOrderDashboard;
