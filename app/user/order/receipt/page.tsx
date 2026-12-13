import OrderReceipt from "@/components/user/order/OrderReceipt";
import { Metadata } from "next";

export const metadata: Metadata = {
  title: "Receipt",
};

export default function ReceiptPage() {
  return <OrderReceipt />;
}
