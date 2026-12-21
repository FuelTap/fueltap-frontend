import { Badge } from "@/components/ui/badge";
import { formatCurrency } from "@/lib/helpers/help";
import type { CustomerOrderRecord } from "@/lib/server/orders";
import { MapPinHouse } from "lucide-react";
import { formatOrderSummary } from "./DashboardOptionsSection";

const UpComingOrder = ({ order }: { order?: CustomerOrderRecord }) => {
  if (!order) {
    return (
      <div className="bg-neutra-400 py-5 px-4 border border-grey-200 rounded-2xl text-sm text-grey-800">
        No upcoming orders scheduled.
      </div>
    );
  }

  const summary = formatOrderSummary(order);

  return (
    <div className="bg-neutra-400 py-5 px-4 border border-grey-200 rounded-2xl flex flex-col lg:flex-row lg:items-center lg:justify-between">
      <div className="flex items-center gap-4 mb-5 lg:mb-0">
        <MapPinHouse className="text-black shrink-0" size={24} />
        <ul className="space-y-1.5">
          <li>
            <span className="text-xs text-grey-800 md:text-sm">Station: </span>
            <span className="text-sm lg:text-base text-black font-medium">
              {summary.stationName}
            </span>
          </li>
          <li>
            <span className="text-xs text-grey-800 lg:text-sm">Amount: </span>
            <span className="text-sm lg:text-base text-black font-medium">
              <span className="text-base lg:text-lg">
                {summary.quantity > 0 ? `${summary.quantity}L ` : ""}
              </span>
              {summary.fuelLabel} ·{" "}
              <span>{formatCurrency(summary.totalAmount)}</span>
            </span>
          </li>
          <li>
            <span className="text-xs text-grey-800 md:text-sm">
              Delivery Address:{" "}
            </span>
            <span className="text-sm lg:text-base text-black font-medium">
              {summary.deliveryAddress}
            </span>
          </li>
        </ul>
      </div>

      <Badge variant={"scheduled"} className="w-full p-4 capitalize lg:w-fit!">
        {order.status}
      </Badge>
    </div>
  );
};

export default UpComingOrder;
