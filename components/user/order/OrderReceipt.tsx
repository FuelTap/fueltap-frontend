"use client";

import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Clock, Fuel, MapPin } from "lucide-react";
import DownloadReceiptButton from "@/components/user/order/DownloadReceiptButton";
import Image from "next/image";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { useEffect } from "react";
import { useOrder } from "@/context/OrderProvider";
import { formatCurrency } from "@/lib/helpers/help";
import type { ReceiptTransaction } from "@/lib/helpers/receipt";
import { getOrderDetails } from "@/lib/server/orders";

export default function OrderReceipt() {
  const { createdOrder, setCreatedOrder } = useOrder();
  const searchParams = useSearchParams();
  const orderIdParam = searchParams.get("orderId");

  useEffect(() => {
    if (!orderIdParam || createdOrder?.orderId === orderIdParam) return;
    let active = true;
    getOrderDetails(orderIdParam)
      .then((res) => {
        if (!active || !res.success || !res.data) return;
        const order = res.data.order ?? res.data;
        const item = order.items?.[0];
        const qty = item?.quantity ?? 0;
        const unitPrice = item?.pricePerLitre ?? item?.price ?? 0;
        setCreatedOrder({
          orderId: order._id || order.id || order.orderNumber || orderIdParam,
          stationName:
            order.station?.stationName ||
            order.station?.name ||
            order.manager?.stationName ||
            order.manager?.name ||
            order.supplierName ||
            "FuelTap Supplier",
          fuelType:
            item?.fuelType || item?.productName || item?.name || "Fuel",
          quantity: qty,
          pricePerLitre: unitPrice,
          deliveryAddress: order.deliveryAddress || "Delivery address",
          deliveryFee: 0,
          serviceCharge: 0,
          totalAmount: order.totalAmount ?? qty * unitPrice,
          status: order.status || "confirmed",
          createdAt: order.createdAt || new Date().toISOString(),
        });
      })
      .catch(() => {});

    return () => {
      active = false;
    };
  }, [orderIdParam, createdOrder?.orderId, setCreatedOrder]);

  const orderId = createdOrder?.orderId ?? orderIdParam ?? "FT-ORDER";
  const quantity = createdOrder?.quantity ?? 0;
  const fuelType = createdOrder?.fuelType ?? "Fuel";
  const pricePerLitre = createdOrder?.pricePerLitre ?? 0;
  const stationName = createdOrder?.stationName ?? "FuelTap Supplier";
  const deliveryAddress = createdOrder?.deliveryAddress ?? "Delivery address";

  const receiptTransaction: ReceiptTransaction | undefined = createdOrder
    ? {
        id: createdOrder.orderId,
        orderId: createdOrder.orderId,
        tnxType: "Fuel Purchase",
        title: createdOrder.stationName,
        fuelType: createdOrder.fuelType,
        quantityLitres: createdOrder.quantity,
        pricePerLitre: createdOrder.pricePerLitre,
        subtotal: createdOrder.quantity * createdOrder.pricePerLitre,
        deliveryAddress: createdOrder.deliveryAddress,
        deliveryFee: createdOrder.deliveryFee,
        serviceCharge: createdOrder.serviceCharge,
        amt: createdOrder.totalAmount,
        date: createdOrder.createdAt,
        paymentStatus: "successful",
        paymentMethod: "FuelTap Wallet",
        paymentReference: createdOrder.orderId,
      }
    : undefined;

  return (
    <div className="flex h-100 w-full items-center flex-col rounded-2xl border border-gray-100 bg-neutral-400 p-2 md:h-120 md:w-125 md:p-8 lg:w-140 2xl:min-h-140">
      <Image
        width={184}
        height={184}
        alt="success image"
        src={"/assets/others/success.png"}
      />
      <h1 className="text-3xl text-center font-semibold mb-6">
        Payment Successful
      </h1>

      <div className="border border-gray-200 rounded-lg shadow-sm mb-6 w-full">
        <div className="p-3 md:px-6 md:py-4">
          <div className="mb-4 flex items-center gap-4">
            <Fuel size={20} className="text-primary hidden md:block" />

            <div>
              <div className="flex items-center gap-1">
                <h5 className="text-xl md:text-2xl font-semibold uppercase">
                  {quantity}L
                </h5>
                <span className="flex items-center gap-px">
                  <span className="size-1 rounded-full bg-grey-800"></span>
                  <Badge
                    className={"text-accent text-sm md:text-base"}
                    variant={"ghost"}
                  >
                    {fuelType}
                  </Badge>
                </span>
              </div>
              <div className="flex items-center gap-1">
                <h5 className="text-green-500 text-xs md:text-sm font-medium">
                  {formatCurrency(pricePerLitre)}/ltr
                </h5>
                <span className="flex items-center gap-px">
                  <span className="size-1 rounded-full bg-grey-800"></span>
                  <Badge
                    className={"text-grey-800 text-sm md:text-base"}
                    variant={"ghost"}
                  >
                    {stationName}
                  </Badge>
                </span>
              </div>
            </div>
          </div>

          <div className="flex flex-col gap-1 md:flex-row justify-between md:items-center">
            <div className="flex gap-2 max-sm:items-center">
              <MapPin size={18} className="text-neutra-1000 shrink-0" />
              <div className="gap-1 max-sm:items-center flex md:flex-col">
                <h5 className="text-xs text-grey-800">Deliver to</h5>
                <p className="text-sm font-medium line-clamp-1">
                  {deliveryAddress}
                </p>
              </div>
            </div>

            <div className="flex gap-2 max-sm:items-center">
              <div className="gap-1 max-sm:items-center flex md:flex-col">
                <h5 className="text-xs text-grey-800">Est. Delivery Period</h5>
                <p className="text-sm font-medium">1 hr 30min.</p>
              </div>
              <Clock size={18} className="text-neutra-1000 max-sm:-order-1" />
            </div>
          </div>
        </div>

        <div className="border-dotted border-t my-2 h-1 border-gray-400"></div>

        <div className="p-3 md:px-6 md:py-4">
          <div className="flex items-center justify-between mb-3 md:mb-4">
            <small className="text-xs text-grey-800">OrderID</small>
            <p className="text-xs font-medium md:text-sm">#{orderId}</p>
          </div>
          <div className="flex items-center justify-between">
            <small className="text-xs text-grey-800">Status</small>
            <p className="text-xs font-medium capitalize md:text-sm">
              {createdOrder?.status ?? "confirmed"}
            </p>
          </div>
        </div>
      </div>

      <div className="w-full space-y-2">
        <Link href="/user/orders" className="block w-full">
          <Button size={"full"} className={"w-full"}>
            Okay
          </Button>
        </Link>

        <DownloadReceiptButton transaction={receiptTransaction} />
      </div>
    </div>
  );
}
