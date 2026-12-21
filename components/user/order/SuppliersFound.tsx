"use client";
import { Button } from "@/components/ui/button";
import { useOrder } from "@/context/OrderProvider";
import { formatCurrency } from "@/lib/helpers/help";
import { ChevronLeft, Fuel, LocateFixed } from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/navigation";

export default function SuppliersFound({ onBack }: { onBack?: () => void }) {
  const { push } = useRouter();
  const {
    selectedAddress,
    nearbySuppliers,
    selectedSupplier,
    setSelectedSupplier,
  } = useOrder();

  return (
    <div className="relative flex h-100 w-full flex-col rounded-2xl border border-gray-100 bg-neutral-400 p-5 md:h-120 md:w-125 md:p-8 lg:w-140 2xl:min-h-140">
      <div className="mb-3 flex items-center gap-4 py-3 md:mb-6">
        {onBack ? (
          <button
            type="button"
            onClick={onBack}
            aria-label="Back to order details"
            className="flex size-7 items-center justify-center rounded-full bg-neutra-500 md:size-10"
          >
            <ChevronLeft size={16} />
          </button>
        ) : (
          <Link
            href="/user/order/step-2"
            aria-label="Back to order details"
            className="flex size-7 items-center justify-center rounded-full bg-neutra-500 md:size-10"
          >
            <ChevronLeft size={16} />
          </Link>
        )}
        <h4 className="text-2xl font-semibold md:text-[28px] lg:text-3xl">
          <span className="text-primary-400">{nearbySuppliers.length}</span>{" "}
          {nearbySuppliers.length === 1 ? "supplier" : "suppliers"} found
        </h4>
      </div>
      <div className="mb-2 flex items-center justify-between py-3 md:mb-4">
        <h4 className="truncate text-base font-medium md:text-lg">
          {selectedAddress?.display_name || "Delivery address"}
        </h4>
        <LocateFixed size={22} className="shrink-0 text-yellow-700" />
      </div>
      <div className="mb-7 space-y-4 overflow-y-auto">
        {nearbySuppliers.length === 0 ? (
          <div className="rounded-xl border border-grey-200 bg-white p-5 text-center text-sm text-grey-800">
            No suppliers found for your selection. Go back to adjust your
            location or fuel type.
          </div>
        ) : (
          nearbySuppliers.map((supplier) => {
            const isSelected =
              selectedSupplier?.managerId === supplier.managerId &&
              selectedSupplier?.productId === supplier.productId;
            return (
              <div
                key={`${supplier.managerId}-${supplier.productId}`}
                className={`flex items-center justify-between rounded-xl px-4 py-2 ${
                  isSelected
                    ? "bg-linear-to-r from-[#DDDEFC] to-[#E7F8F2] border-2 border-primary"
                    : "bg-transparent border-[0.5px] border-grey-200"
                } cursor-pointer hover:bg-linear-to-r from-[#DDDEFC] to-[#E7F8F2] hover:border-primary transition-all duration-150 ease-in-out`}
                onClick={() => setSelectedSupplier(supplier)}
              >
                <div className="flex items-center gap-2">
                  <span
                    className={`flex size-7 items-center justify-center rounded-full ${
                      isSelected ? "bg-white" : "bg-neutral-400"
                    } md:size-10`}
                  >
                    <Fuel size={16} className="text-primary" />
                  </span>
                  <div className="flex flex-col">
                    <h5 className="text-sm font-medium md:text-lg">
                      {supplier.stationName}
                    </h5>
                    <small className="text-sm font-normal text-neutra-1000 md:text-base">
                      {supplier.address || supplier.deliveryTime || supplier.fuelType}
                    </small>
                  </div>
                </div>
                <h5 className="text-base font-medium text-green-500 md:text-xl">
                  {formatCurrency(supplier.pricePerLitre)}/ltr
                </h5>
              </div>
            );
          })
        )}
      </div>
      <div className="mt-auto">
        <Button
          size="full"
          disabled={!selectedSupplier}
          onClick={() => push("/user/order/summary")}
        >
          Next
        </Button>
      </div>
    </div>
  );
}
