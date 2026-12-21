"use client";

import { useEffect, useState } from "react";
import { Fuel, Loader2, MapPin } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { formatCurrency } from "@/lib/helpers/help";
import {
  getOrderHistory,
  type CustomerOrderRecord,
  type OrderHistoryStatus,
} from "@/lib/server/orders";

interface OrderHistoryListProps {
  statuses: OrderHistoryStatus[];
  emptyState: React.ReactNode;
}

const STATUS_STEPS = ["pending", "confirmed", "in-transit", "delivered"];

function getStatusBadgeClass(status: string) {
  switch (status.toLowerCase()) {
    case "delivered":
      return "bg-green-50 text-green-600 border-green-200";
    case "cancelled":
      return "bg-red-50 text-error border-red-200";
    case "in-transit":
      return "bg-primary-50 text-primary-500 border-primary-100";
    default:
      return "bg-yellow-100 text-yellow-700 border-yellow-200";
  }
}

export default function OrderHistoryList({
  statuses,
  emptyState,
}: OrderHistoryListProps) {
  const [orders, setOrders] = useState<CustomerOrderRecord[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [trackingId, setTrackingId] = useState<string | null>(null);

  useEffect(() => {
    let active = true;

    async function load() {
      setLoading(true);
      setError(null);
      try {
        const res = await getOrderHistory({ page: 1, limit: 25 });
        if (!active) return;

        if (!res.success) {
          setError(res.message);
          setOrders([]);
          return;
        }

        const filtered = res.orders.filter((order) =>
          statuses.includes(
            (order.status || "").toLowerCase() as OrderHistoryStatus,
          ),
        );
        setOrders(filtered);
      } catch {
        if (active) setError("Could not load your orders.");
      } finally {
        if (active) setLoading(false);
      }
    }

    load();
    return () => {
      active = false;
    };
  }, [statuses]);

  if (loading) {
    return (
      <div className="flex items-center justify-center py-12 text-grey-800">
        <Loader2 className="mr-2 size-5 animate-spin" />
        <span className="text-sm md:text-base">Loading orders...</span>
      </div>
    );
  }

  if (error) {
    return (
      <div className="rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-error">
        {error}
      </div>
    );
  }

  if (orders.length === 0) {
    return <>{emptyState}</>;
  }

  return (
    <div className="space-y-4">
      {orders.map((order, idx) => {
        const id = order._id || order.id || order.orderNumber || `order-${idx}`;
        const firstItem = order.items?.[0];
        const fuelLabel =
          firstItem?.fuelType ||
          firstItem?.productName ||
          firstItem?.name ||
          "Fuel";
        const quantity = firstItem?.quantity ?? 0;
        const stationName =
          order.station?.stationName ||
          order.station?.name ||
          order.manager?.stationName ||
          order.manager?.name ||
          order.supplierName ||
          "FuelTap Supplier";
        const status = (order.status || "pending").toLowerCase();
        const currentStepIndex = STATUS_STEPS.indexOf(status);
        const isTracking = trackingId === id;

        return (
          <article
            key={id}
            className="rounded-2xl border border-grey-200 bg-white p-4 shadow-xs md:p-6"
          >
            <div className="flex flex-wrap items-start justify-between gap-3">
              <div className="flex items-center gap-3">
                <span className="flex size-10 items-center justify-center rounded-full bg-primary-50 text-primary">
                  <Fuel size={18} />
                </span>
                <div>
                  <h3 className="text-base font-semibold text-black md:text-lg">
                    {quantity > 0 ? `${quantity}L ` : ""}
                    {fuelLabel}
                  </h3>
                  <p className="text-xs text-grey-800 md:text-sm">
                    {stationName}
                  </p>
                </div>
              </div>

              <div className="flex items-center gap-3">
                {typeof order.totalAmount === "number" && (
                  <span className="text-sm font-semibold text-black md:text-base">
                    {formatCurrency(order.totalAmount)}
                  </span>
                )}
                <Badge
                  variant="outline"
                  className={`capitalize ${getStatusBadgeClass(status)}`}
                >
                  {status}
                </Badge>
              </div>
            </div>

            <div className="mt-4 flex flex-wrap items-center justify-between gap-2 text-xs text-grey-800 md:text-sm">
              <span className="flex items-center gap-1.5">
                <MapPin size={14} />
                {order.deliveryAddress || "Delivery address"}
              </span>

              <div className="flex items-center gap-4">
                {order.createdAt && (
                  <span>
                    {new Date(order.createdAt).toLocaleDateString("en-US", {
                      month: "short",
                      day: "numeric",
                      year: "numeric",
                    })}
                  </span>
                )}
                {status !== "cancelled" && (
                  <button
                    type="button"
                    onClick={() => setTrackingId(isTracking ? null : id)}
                    className="cursor-pointer font-medium text-primary hover:underline"
                  >
                    {isTracking ? "Hide tracking" : "Track delivery"}
                  </button>
                )}
              </div>
            </div>

            {isTracking && status !== "cancelled" && (
              <div className="mt-4 grid grid-cols-4 gap-2 border-t border-gray-100 pt-4">
                {STATUS_STEPS.map((step, stepIdx) => {
                  const reached = currentStepIndex >= stepIdx;
                  return (
                    <div key={step} className="space-y-1.5">
                      <div
                        className={`h-1.5 rounded-full ${
                          reached ? "bg-green-500" : "bg-gray-200"
                        }`}
                      />
                      <p
                        className={`text-[11px] capitalize md:text-xs ${
                          reached ? "font-medium text-black" : "text-grey-800"
                        }`}
                      >
                        {step.replace("-", " ")}
                      </p>
                    </div>
                  );
                })}
              </div>
            )}
          </article>
        );
      })}
    </div>
  );
}
