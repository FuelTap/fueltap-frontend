"use client";

import { Badge } from "@/components/ui/badge";
import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { Clock, Fuel, MapPin, PenLine, Wallet } from "lucide-react";
import WalletPopup from "@/components/user/wallet/WalletPopUp";
import SuccessAnimation from "@/components/web/SuccessAnimation";
import { Button } from "@/components/ui/button";
import { useOrder } from "@/context/OrderProvider";
import { formatCurrency } from "@/lib/helpers/help";
import { getWalletBalance } from "@/lib/server/wallet";
import { createOrder } from "@/lib/server/orders";
import { toast } from "@/components/ui/toast";
import Link from "next/link";

const OrderSummary = () => {
  const { back, push } = useRouter();
  const {
    selectedAddress,
    orderType,
    recipientName,
    recipientPhone,
    fuelType,
    quantity,
    frequency,
    selectedSupplier,
    setCreatedOrder,
  } = useOrder();

  const [walletBalance, setWalletBalance] = useState<number>(0);
  const [isSuccessful, setIsSuccessful] = useState(false);
  const [createdOrderId, setCreatedOrderId] = useState<string>("");

  useEffect(() => {
    let active = true;
    getWalletBalance()
      .then((res) => {
        if (active && res.success && typeof res.data?.balance === "number") {
          setWalletBalance(res.data.balance);
        }
      })
      .catch(() => {});
    return () => {
      active = false;
    };
  }, []);

  const pricePerLitre = selectedSupplier?.pricePerLitre ?? 0;
  const fuelSubtotal = pricePerLitre * quantity;
  const deliveryFee = 0;
  const serviceCharge = 0;
  const grandTotal = fuelSubtotal + deliveryFee + serviceCharge;

  async function handlePay(pin: string): Promise<boolean> {
    if (!selectedSupplier) {
      toast.add({
        type: "error",
        description: "Please select a supplier first.",
      });
      push("/user/order/suppliers-found");
      return false;
    }

    const deliveryAddress = selectedAddress?.display_name?.trim();
    if (!deliveryAddress) {
      toast.add({
        type: "error",
        description: "Please select a delivery address.",
      });
      push("/user/order/location");
      return false;
    }

    const isFriendOrder = orderType === "others";
    if (
      isFriendOrder &&
      (!recipientName.trim() || !recipientPhone.trim())
    ) {
      toast.add({
        type: "error",
        description: "Please enter the recipient's name and phone number.",
      });
      push("/user/order/step-2");
      return false;
    }

    const res = await createOrder({
      managerId: selectedSupplier.managerId,
      deliveryAddress,
      paymentPin: pin,
      orderFor: isFriendOrder ? "friend" : "self",
      ...(isFriendOrder
        ? {
            recipientName: recipientName.trim(),
            recipientPhone: recipientPhone.trim(),
          }
        : {}),
      frequency: frequency === "Recurring" ? "recurring" : "one-time",
      items: [
        {
          product_id: selectedSupplier.productId,
          quantity,
        },
      ],
    });

    if (!res.success) {
      toast.add({
        type: "error",
        title: "Order failed",
        description:
          res.message || "Could not place your order. Please try again.",
      });
      return false;
    }

    const data = res.data as Record<string, unknown> | undefined;
    const orderObj =
      (data?.order as Record<string, unknown> | undefined) ?? data;
    const orderId = String(
      orderObj?._id ?? orderObj?.id ?? orderObj?.orderNumber ?? "FT-ORDER",
    );

    setCreatedOrder({
      orderId,
      stationName: selectedSupplier.stationName,
      fuelType: selectedSupplier.fuelType || fuelType,
      quantity,
      pricePerLitre,
      deliveryAddress,
      deliveryFee,
      serviceCharge,
      totalAmount: Number(orderObj?.totalAmount ?? grandTotal) || grandTotal,
      status: String(orderObj?.status ?? "confirmed"),
      createdAt: String(orderObj?.createdAt ?? new Date().toISOString()),
    });

    setCreatedOrderId(orderId);
    setIsSuccessful(true);
    return true;
  }

  if (isSuccessful) {
    const receiptHref = createdOrderId
      ? `/user/order/receipt?orderId=${encodeURIComponent(createdOrderId)}`
      : "/user/order/receipt";
    return (
      <SuccessAnimation link={receiptHref} time={2500}>
        <div className="flex flex-col items-center justify-center gap-4 text-white">
          <h3 className="text-3xl">Payment Successful</h3>
          <p>Your order is on its way</p>
        </div>
      </SuccessAnimation>
    );
  }

  if (!selectedSupplier) {
    return (
      <div className="flex w-full flex-col items-center justify-center gap-4 rounded-2xl border border-gray-100 bg-neutral-400 p-8 text-center md:w-125 lg:w-140">
        <h2 className="text-lg font-medium">No supplier selected</h2>
        <p className="text-sm text-grey-800">
          Please choose a nearby supplier before reviewing your order.
        </p>
        <Link href="/user/order/suppliers-found" className="w-full max-w-xs">
          <Button size="full">Choose Supplier</Button>
        </Link>
      </div>
    );
  }

  return (
    <div className="flex h-100 w-full flex-col rounded-2xl border border-gray-100 bg-neutral-400 p-2 md:h-120 md:w-125 md:p-8 lg:w-140 2xl:min-h-140">
      {/* header */}
      <div className="space-y-2 mb-5">
        <h2 className="text-sm md:text-base font-medium lg:text-xl">
          Review your order
        </h2>
        <p className="text-grey-800 text-sm lg:text-base font-normal">
          Check everything looks right before you pay.
        </p>
      </div>

      <div className="p-3 md:px-6 md:py-4 border border-gray-200 rounded-lg shadow-sm mb-4">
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
                  {selectedSupplier.fuelType || fuelType}
                </Badge>
              </span>
              <span className="flex items-center gap-px">
                <span className="size-1 rounded-full bg-grey-800"></span>
                <Badge
                  className={"text-grey-800 text-sm md:text-base"}
                  variant={"outline"}
                >
                  {frequency}
                </Badge>
              </span>
            </div>
            <div className="flex items-center gap-1 ">
              <h5 className="text-green-500 text-xs md:text-sm font-medium">
                {formatCurrency(pricePerLitre)}/ltr
              </h5>
              <span className="flex items-center gap-px ">
                <span className="size-1 rounded-full bg-grey-800"></span>
                <Badge
                  className={"text-grey-800 text-sm md:text-base"}
                  variant={"ghost"}
                >
                  {selectedSupplier.stationName}
                </Badge>
              </span>
            </div>
          </div>

          <button
            type="button"
            onClick={() => push("/user/order/step-2")}
            aria-label="Edit order details"
            className="ml-auto text-primary cursor-pointer"
          >
            <PenLine size={20} />
          </button>
        </div>

        <div className="flex flex-col gap-1 md:flex-row justify-between md:items-center">
          <div className="flex gap-2 max-sm:items-center">
            <MapPin size={18} className="text-neutra-1000 shrink-0" />
            <div className="gap-1 max-sm:items-center flex md:flex-col">
              <h5 className="text-xs text-grey-800">Deliver to</h5>
              <p className="text-sm font-medium line-clamp-1">
                {selectedAddress?.display_name || "Delivery address"}
              </p>
            </div>
          </div>

          <div className="flex gap-2 max-sm:items-center">
            <div className="gap-1 max-sm:items-center flex md:flex-col">
              <h5 className="text-xs text-grey-800">Est. Delivery Period</h5>
              <p className="text-sm font-medium">
                {selectedSupplier.deliveryTime || "1 hr 30min."}
              </p>
            </div>
            <Clock size={18} className="text-neutra-1000 max-sm:-order-1" />
          </div>
        </div>
      </div>

      <div className="border border-gray-200 rounded-lg shadow-sm">
        <div className="md:px-6 md:py-4 p-3">
          <div className="flex items-center justify-between mb-3 md:mb-4">
            <small className="text-xs text-grey-800">
              {selectedSupplier.fuelType || fuelType} · {quantity}L @{" "}
              {formatCurrency(pricePerLitre)}/L
            </small>
            <p className="text-xs font-medium md:text-sm">
              {formatCurrency(fuelSubtotal)}
            </p>
          </div>
          <div className="flex items-center justify-between mb-3 md:mb-4">
            <small className="text-xs text-grey-800">Delivery fee</small>
            <p className="text-xs font-medium md:text-sm">
              {formatCurrency(deliveryFee)}
            </p>
          </div>
          <div className="flex items-center justify-between mb-3">
            <small className="text-xs text-grey-800">Service charge</small>
            <p className="text-xs font-medium md:text-sm">
              {formatCurrency(serviceCharge)}
            </p>
          </div>
        </div>
        {/* total */}
        <div className="border-dotted border-t h-1 border-gray-400"></div>
        <div className="px-6 flex items-center justify-between mb-3 md:mb-6">
          <p className="text-sm font-medium text-grey-800">Total</p>
          <p className="text-sm font-semibold">{formatCurrency(grandTotal)}</p>
        </div>
      </div>

      <div className="mt-6">
        <div className="flex items-center justify-between mb-4">
          <span className="flex items-center gap-2">
            <Wallet size={14} />
            <h5 className="text-xs text-grey-800 font-medium md:text-sm">
              Wallet Balance
            </h5>
          </span>

          <h5 className="text-xs font-semibold md:text-sm">
            {formatCurrency(walletBalance)}
          </h5>
        </div>

        <div className="flex items-center gap-1 mt-auto!">
          <Button
            variant={"outline"}
            size={"full"}
            className={
              "text-primary border-primary outline-primary max-sm:p-2 basis-1/2"
            }
            type="button"
            onClick={() => back()}
          >
            Back
          </Button>

          <WalletPopup
            amount={grandTotal}
            walletBalance={walletBalance}
            OnPay={handlePay}
          />
        </div>
      </div>
    </div>
  );
};

export default OrderSummary;
