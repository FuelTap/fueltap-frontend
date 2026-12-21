"use server";

import { authenticatedApiRequest } from "@/lib/helpers/fetch/authenticatedApiRequest";

export type FuelType = "Petrol" | "Diesel" | "Cooking Gas";

export type SupplierPrice = {
  id: string;
  supplierName: string;
  logoUrl: string | null;
  fuelType: FuelType;
  pricePerLitre: number;
  location: string;
  deliveryTime: string;
  lastUpdated: string; // ISO date
  // "error" means the supplier is listed but its latest price couldn't be loaded.
  status: "available" | "error";
};

export type PricesErrorReason = "network" | "unavailable";

export type PricesResult =
  | { success: true; suppliers: SupplierPrice[]; syncedAt: string }
  | { success: false; reason: PricesErrorReason };

export type SupplierPriceResult =
  | { success: true; supplier: SupplierPrice }
  | { success: false; message: string };

function normalizeFuelType(raw?: string): FuelType {
  const value = (raw || "").toLowerCase();
  if (value.includes("diesel") || value.includes("ago")) return "Diesel";
  if (
    value.includes("gas") ||
    value.includes("lpg") ||
    value.includes("cooking")
  ) {
    return "Cooking Gas";
  }
  return "Petrol";
}

function normalizePrices(rawData: unknown): SupplierPrice[] {
  const list = Array.isArray(rawData)
    ? rawData
    : rawData && typeof rawData === "object"
      ? ((rawData as Record<string, unknown>).prices ??
        (rawData as Record<string, unknown>).suppliers ??
        (rawData as Record<string, unknown>).products ??
        (rawData as Record<string, unknown>).items ??
        (rawData as Record<string, unknown>).data ??
        [])
      : [];

  if (!Array.isArray(list)) return [];

  const now = new Date().toISOString();
  const normalized: SupplierPrice[] = [];

  for (let i = 0; i < list.length; i++) {
    const item = list[i];
    if (!item || typeof item !== "object") continue;
    const rec = item as Record<string, unknown>;
    const station = rec.station as Record<string, unknown> | undefined;
    const product = rec.product as Record<string, unknown> | undefined;

    const rawPrice =
      rec.pricePerLitre ??
      rec.price ??
      product?.price ??
      product?.pricePerLitre;
    const numericPrice = Number(rawPrice);
    const hasPrice = Number.isFinite(numericPrice) && numericPrice > 0;

    const supplierName = String(
      rec.supplierName ??
        rec.stationName ??
        station?.name ??
        rec.name ??
        "Fuel Station",
    );
    const fuelType = normalizeFuelType(
      String(
        rec.fuelType ??
          rec.fueltype ??
          rec.productName ??
          product?.name ??
          rec.name ??
          "petrol",
      ),
    );
    const id = String(
      rec.id ??
        rec._id ??
        product?._id ??
        `${supplierName.toLowerCase().replace(/\s+/g, "-")}-${fuelType.toLowerCase().replace(/\s+/g, "-")}-${i}`,
    );

    normalized.push({
      id,
      supplierName,
      logoUrl:
        typeof rec.logoUrl === "string"
          ? rec.logoUrl
          : typeof station?.logoUrl === "string"
            ? station.logoUrl
            : null,
      fuelType,
      pricePerLitre: hasPrice ? numericPrice : 0,
      location: String(
        rec.location ?? rec.address ?? station?.address ?? "Nearby",
      ),
      deliveryTime: String(rec.deliveryTime ?? "1-2hrs"),
      lastUpdated: String(rec.lastUpdated ?? rec.updatedAt ?? now),
      status: hasPrice ? "available" : "error",
    });
  }

  return normalized;
}

// ========================GET PRICES========================
export async function getFuelPrices(): Promise<PricesResult> {
  const res = await authenticatedApiRequest<void, unknown>(
    "/api/v1/customer/prices",
    "GET",
  );

  if (!res.success) {
    const msg = (res.message || "").toLowerCase();
    const reason: PricesErrorReason = msg.includes("network")
      ? "network"
      : "unavailable";
    return { success: false, reason };
  }

  return {
    success: true,
    suppliers: normalizePrices(res.data),
    syncedAt: new Date().toISOString(),
  };
}

// ========================REFRESH ONE SUPPLIER========================
export async function refreshSupplierPrice(
  id: string,
): Promise<SupplierPriceResult> {
  const res = await getFuelPrices();
  if (!res.success) {
    return { success: false, message: "Unable to refresh supplier price." };
  }

  const supplier = res.suppliers.find((item) => item.id === id);
  if (!supplier) {
    return { success: false, message: "Supplier not found." };
  }

  return {
    success: true,
    supplier,
  };
}
