"use client";
import {
  createContext,
  useContext,
  useEffect,
  useState,
  ReactNode,
} from "react";
import type {
  CreatedOrderReceipt,
  NearbySupplierOption,
} from "@/lib/server/orders";

const ORDER_DRAFT_KEY = "fueltap-order-draft";

export type OrderType = "personal" | "others" | "";

export interface SelectedAddress {
  display_name: string;
  lat: string;
  lng: string;
}

interface OrderDraft {
  selectedAddress?: SelectedAddress;
  mapPosition: [number, number];
  orderType: OrderType;
  recipientName: string;
  recipientPhone: string;
  fuelType: string;
  quantity: number;
  frequency: string;
  nearbySuppliers: NearbySupplierOption[];
  selectedSupplier: NearbySupplierOption | null;
  createdOrder: CreatedOrderReceipt | null;
}

interface OrderContextType {
  selectedAddress?: SelectedAddress;
  setSelectedAddress: (address?: SelectedAddress) => void;
  mapPosition: [number, number];
  setMapPosition: (position: [number, number]) => void;
  orderType: OrderType;
  setOrderType: (type: OrderType) => void;
  recipientName: string;
  setRecipientName: (name: string) => void;
  recipientPhone: string;
  setRecipientPhone: (phone: string) => void;
  fuelType: string;
  setFuelType: (fuelType: string) => void;
  quantity: number;
  setQuantity: (quantity: number) => void;
  frequency: string;
  setFrequency: (frequency: string) => void;
  nearbySuppliers: NearbySupplierOption[];
  setNearbySuppliers: (suppliers: NearbySupplierOption[]) => void;
  selectedSupplier: NearbySupplierOption | null;
  setSelectedSupplier: (supplier: NearbySupplierOption | null) => void;
  createdOrder: CreatedOrderReceipt | null;
  setCreatedOrder: (order: CreatedOrderReceipt | null) => void;
}

const OrderContext = createContext<OrderContextType | undefined>(undefined);

export function OrderProvider({ children }: { children: ReactNode }) {
  const [selectedAddress, setSelectedAddress] = useState<SelectedAddress>();
  const [mapPosition, setMapPosition] = useState<[number, number]>([0, 0]);
  const [orderType, setOrderType] = useState<OrderType>("");
  const [recipientName, setRecipientName] = useState<string>("");
  const [recipientPhone, setRecipientPhone] = useState<string>("");
  const [fuelType, setFuelType] = useState<string>("Petrol");
  const [quantity, setQuantity] = useState<number>(10);
  const [frequency, setFrequency] = useState<string>("One-Time");
  const [nearbySuppliers, setNearbySuppliers] = useState<
    NearbySupplierOption[]
  >([]);
  const [selectedSupplier, setSelectedSupplier] =
    useState<NearbySupplierOption | null>(null);
  const [createdOrder, setCreatedOrder] =
    useState<CreatedOrderReceipt | null>(null);
  const [hasLoadedDraft, setHasLoadedDraft] = useState(false);

  useEffect(() => {
    let active = true;

    queueMicrotask(() => {
      if (!active) return;
      try {
        const savedDraft = sessionStorage.getItem(ORDER_DRAFT_KEY);

        if (savedDraft) {
          const draft = JSON.parse(savedDraft) as Partial<OrderDraft>;

          setSelectedAddress(draft.selectedAddress);
          setMapPosition(draft.mapPosition ?? [0, 0]);
          setOrderType(draft.orderType ?? "");
          if (typeof draft.recipientName === "string") {
            setRecipientName(draft.recipientName);
          }
          if (typeof draft.recipientPhone === "string") {
            setRecipientPhone(draft.recipientPhone);
          }
          if (draft.fuelType) setFuelType(draft.fuelType);
          if (typeof draft.quantity === "number" && draft.quantity > 0) {
            setQuantity(draft.quantity);
          }
          if (draft.frequency) setFrequency(draft.frequency);
          if (Array.isArray(draft.nearbySuppliers)) {
            setNearbySuppliers(draft.nearbySuppliers);
          }
          if (draft.selectedSupplier !== undefined) {
            setSelectedSupplier(draft.selectedSupplier);
          }
          if (draft.createdOrder !== undefined) {
            setCreatedOrder(draft.createdOrder);
          }
        }
      } catch (error) {
        console.error("Unable to restore order draft", error);
      } finally {
        setHasLoadedDraft(true);
      }
    });

    return () => {
      active = false;
    };
  }, []);

  useEffect(() => {
    if (!hasLoadedDraft) return;

    const draft: OrderDraft = {
      selectedAddress,
      mapPosition,
      orderType,
      recipientName,
      recipientPhone,
      fuelType,
      quantity,
      frequency,
      nearbySuppliers,
      selectedSupplier,
      createdOrder,
    };

    try {
      sessionStorage.setItem(ORDER_DRAFT_KEY, JSON.stringify(draft));
    } catch (error) {
      console.error("Unable to save order draft", error);
    }
  }, [
    hasLoadedDraft,
    selectedAddress,
    mapPosition,
    orderType,
    recipientName,
    recipientPhone,
    fuelType,
    quantity,
    frequency,
    nearbySuppliers,
    selectedSupplier,
    createdOrder,
  ]);

  return (
    <OrderContext.Provider
      value={{
        selectedAddress,
        setSelectedAddress,
        mapPosition,
        setMapPosition,
        orderType,
        setOrderType,
        recipientName,
        setRecipientName,
        recipientPhone,
        setRecipientPhone,
        fuelType,
        setFuelType,
        quantity,
        setQuantity,
        frequency,
        setFrequency,
        nearbySuppliers,
        setNearbySuppliers,
        selectedSupplier,
        setSelectedSupplier,
        createdOrder,
        setCreatedOrder,
      }}
    >
      {children}
    </OrderContext.Provider>
  );
}

export function useOrder() {
  const context = useContext(OrderContext);
  if (!context)
    throw new Error("useOrder must be used within an OrderProvider");
  return context;
}
