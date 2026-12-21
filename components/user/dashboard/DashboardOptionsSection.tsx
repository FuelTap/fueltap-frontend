import Link from "next/link";
import type { CustomerOrderRecord } from "@/lib/server/orders";
import type { SupplierPrice } from "@/lib/server/prices";
import ActiveOrderDashboard from "./ActiveOrderDashboard";
import BestPrices from "./BestPrices";
import ReOrder from "./ReOrder";
import UpComingOrder from "./UpComingOrder";
import { buttonVariants } from "@/components/ui/button";

export function formatOrderSummary(order: CustomerOrderRecord) {
  const firstItem = order.items?.[0];
  return {
    stationName:
      order.station?.stationName ||
      order.station?.name ||
      order.manager?.stationName ||
      order.manager?.name ||
      order.supplierName ||
      "FuelTap Supplier",
    fuelLabel:
      firstItem?.fuelType ||
      firstItem?.productName ||
      firstItem?.name ||
      "Fuel",
    quantity: firstItem?.quantity ?? 0,
    totalAmount: order.totalAmount ?? 0,
    deliveryAddress: order.deliveryAddress || "Delivery address",
  };
}

const DashboardOptionsSection = ({
  orders = [],
  bestPrices = [],
}: {
  orders?: CustomerOrderRecord[];
  bestPrices?: SupplierPrice[];
}) => {
  const activeOrder = orders.find((o) =>
    ["pending", "confirmed", "in-transit"].includes(
      (o.status || "").toLowerCase(),
    ),
  );
  const upcomingOrder = orders.find((o) =>
    ["pending", "confirmed"].includes((o.status || "").toLowerCase()),
  );
  const pastOrder = orders.find(
    (o) => (o.status || "").toLowerCase() === "delivered",
  );

  return (
    <div className="md:basis-1/2 lg:basis-[54%] space-y-5">
      <h3 className="text-base font-medium md:text-xl mb-2">Active Orders</h3>

      <ActiveOrderDashboard order={activeOrder} />

      {/* best prices */}
      <div className="flex items-center justify-between">
        <h3 className="text-base font-medium md:text-xl mb-2">
          Best prices near you
        </h3>

        <Link
          href="/user/prices"
          className={`${buttonVariants({ variant: "link" })} text-base`}
        >
          View all prices
        </Link>
      </div>

      <div className="flex items-center gap-4 flex-col lg:flex-row">
        {bestPrices.length > 0 ? (
          bestPrices.map((supplier) => (
            <BestPrices key={supplier.id} supplier={supplier} />
          ))
        ) : (
          <BestPrices />
        )}
      </div>

      {/* upcoming orders */}
      <h3 className="text-base font-medium md:text-xl mb-2">Upcoming Orders</h3>

      <UpComingOrder order={upcomingOrder} />

      <h3 className="text-base font-medium md:text-xl mb-2">
        Reorder your usual
      </h3>

      <ReOrder order={pastOrder} />
    </div>
  );
};

export default DashboardOptionsSection;
