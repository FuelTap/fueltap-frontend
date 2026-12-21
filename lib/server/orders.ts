"use server";

import { revalidatePath } from "next/cache";
import { authenticatedApiRequest } from "@/lib/helpers/fetch/authenticatedApiRequest";

export type NearbySupplierOption = {
  managerId: string;
  productId: string;
  stationName: string;
  address: string;
  fuelType: string;
  pricePerLitre: number;
  deliveryTime?: string;
  distance?: number;
};

export type OrderHistoryStatus =
  | "pending"
  | "confirmed"
  | "in-transit"
  | "delivered"
  | "cancelled";

export type OrderItemPayload = {
  product_id: string;
  quantity: number;
};

export type CreateOrderPayload = {
  managerId: string;
  deliveryAddress: string;
  paymentPin: string;
  orderFor?: "self" | "friend";
  recipientName?: string;
  recipientPhone?: string;
  frequency?: "one-time" | "recurring";
  items: OrderItemPayload[];
};

export type CreatedOrderReceipt = {
  orderId: string;
  stationName: string;
  fuelType: string;
  quantity: number;
  pricePerLitre: number;
  deliveryAddress: string;
  deliveryFee: number;
  serviceCharge: number;
  totalAmount: number;
  status: string;
  createdAt: string;
};

export type CustomerOrderRecord = {
  _id?: string;
  id?: string;
  orderNumber?: string;
  status: OrderHistoryStatus | string;
  deliveryAddress?: string;
  totalAmount?: number;
  createdAt?: string;
  estimatedArrival?: string;
  station?: {
    name?: string;
    stationName?: string;
    address?: string;
  };
  manager?: {
    stationName?: string;
    name?: string;
  };
  supplierName?: string;
  items?: Array<{
    product_id?: string;
    productName?: string;
    fuelType?: string;
    name?: string;
    quantity?: number;
    price?: number;
    pricePerLitre?: number;
  }>;
};

export async function geocodeAddress(address: string) {
  return await authenticatedApiRequest<
    { address: string },
    { latitude: number; longitude: number }
  >("/api/v1/customer/location/address", "POST", { address });
}

export async function getAddressHistory() {
  return await authenticatedApiRequest<
    void,
    Array<{ address?: string; display_name?: string; latitude?: number; longitude?: number }>
  >("/api/v1/customer/location/address-history", "GET");
}

function normalizeSuppliersResponse(
  rawData: unknown,
  fallbackFuelType: string,
): NearbySupplierOption[] {
  const list = Array.isArray(rawData)
    ? rawData
    : rawData && typeof rawData === "object"
      ? ((rawData as Record<string, unknown>).suppliers ??
        (rawData as Record<string, unknown>).stations ??
        (rawData as Record<string, unknown>).results ??
        (rawData as Record<string, unknown>).data ??
        [])
      : [];

  if (!Array.isArray(list)) return [];

  const normalized: NearbySupplierOption[] = [];

  for (const item of list) {
    if (!item || typeof item !== "object") continue;
    const rec = item as Record<string, unknown>;
    const product =
      (rec.product as Record<string, unknown> | undefined) ??
      (Array.isArray(rec.products)
        ? (rec.products[0] as Record<string, unknown> | undefined)
        : undefined);

    const managerId = String(
      rec.managerId ??
        rec.manager_id ??
        (rec.manager as Record<string, unknown> | undefined)?._id ??
        rec._id ??
        rec.id ??
        "",
    );
    const productId = String(
      rec.product_id ??
        rec.productId ??
        product?._id ??
        product?.id ??
        "",
    );

    if (!managerId || !productId) continue;

    const station = rec.station as Record<string, unknown> | undefined;
    const stationName = String(
      rec.stationName ??
        rec.supplierName ??
        station?.name ??
        rec.name ??
        "Fuel Station",
    );
    const address = String(
      rec.address ?? station?.address ?? rec.location ?? "",
    );
    const fuelType = String(
      product?.name ??
        product?.fuelType ??
        rec.fuelType ??
        rec.fueltype ??
        fallbackFuelType,
    );
    const rawPrice =
      product?.price ??
      product?.pricePerLitre ??
      rec.pricePerLitre ??
      rec.price ??
      0;

    normalized.push({
      managerId,
      productId,
      stationName,
      address,
      fuelType,
      pricePerLitre: Number(rawPrice) || 0,
      deliveryTime:
        typeof rec.deliveryTime === "string" ? rec.deliveryTime : undefined,
      distance: typeof rec.distance === "number" ? rec.distance : undefined,
    });
  }

  return normalized;
}

export async function findNearbySuppliers(payload: {
  address: string;
  fueltype: string;
  maxDistance?: number;
}) {
  const res = await authenticatedApiRequest<typeof payload, unknown>(
    "/api/v1/customer/orders/nearby-suppliers",
    "POST",
    {
      address: payload.address,
      fueltype: payload.fueltype.toLowerCase(),
      maxDistance: payload.maxDistance ?? 5000,
    },
  );

  if (!res.success) {
    return {
      success: false as const,
      message: res.message || "No nearby suppliers found.",
      suppliers: [] as NearbySupplierOption[],
    };
  }

  const suppliers = normalizeSuppliersResponse(res.data, payload.fueltype);
  return {
    success: true as const,
    message: res.message,
    suppliers,
  };
}

export async function createOrder(payload: CreateOrderPayload) {
  const res = await authenticatedApiRequest<
    CreateOrderPayload,
    Record<string, unknown>
  >("/api/v1/customer/orders", "POST", payload);

  if (res.success) {
    revalidatePath("/user", "layout");
  }

  return res;
}

export async function getOrderDetails(orderId: string) {
  return await authenticatedApiRequest<
    void,
    { order?: CustomerOrderRecord } & CustomerOrderRecord
  >(`/api/v1/customer/orders/${encodeURIComponent(orderId)}`, "GET");
}

export async function getOrderHistory(params?: {
  page?: number;
  limit?: number;
  status?: OrderHistoryStatus;
}) {
  const searchParams = new URLSearchParams();
  if (params?.page) searchParams.set("page", String(params.page));
  if (params?.limit) searchParams.set("limit", String(params.limit));
  if (params?.status) searchParams.set("status", params.status);

  const query = searchParams.toString();
  const res = await authenticatedApiRequest<
    void,
    | {
        orders?: CustomerOrderRecord[];
        data?: CustomerOrderRecord[];
        total?: number;
        page?: number;
        limit?: number;
      }
    | CustomerOrderRecord[]
  >(`/api/v1/customer/orders/history${query ? `?${query}` : ""}`, "GET");

  if (!res.success) {
    return {
      success: false as const,
      message: res.message || "Failed to load orders.",
      orders: [] as CustomerOrderRecord[],
    };
  }

  const raw = res.data;
  const orders = Array.isArray(raw)
    ? raw
    : Array.isArray(raw?.orders)
      ? raw.orders
      : Array.isArray(raw?.data)
        ? raw.data
        : [];

  return {
    success: true as const,
    message: res.message,
    orders,
  };
}
