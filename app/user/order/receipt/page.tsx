import OrderReceipt from "@/components/user/order/OrderReceipt";
import { Metadata } from "next";
import { Suspense } from "react";

export const metadata: Metadata = {
  title: "Receipt",
};

export default function ReceiptPage() {
  return (
    <Suspense fallback={<div>Loading receipt...</div>}>
      <OrderReceipt />
    </Suspense>
  );
}
