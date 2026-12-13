"use server";

import { revalidatePath, revalidateTag } from "next/cache";
import { authenticatedApiRequest } from "../helpers/fetch/authenticatedApiRequest";
import {
  bankAccountSchema,
  BankAccountSchemaInput,
  PinInput,
  pinSchema,
} from "../validators/WalletSchema";

export async function getWalletBalance() {
  return await authenticatedApiRequest<void, { balance: number }>(
    `/api/v1/customer/wallet/balance`,
  );
}

// {
//   data: {
//     authorization_url: string;
//     access_code: string;
//     reference: string;
//   };
// }
export async function initializeAddFundToWallet(amount: number) {
  return await authenticatedApiRequest<
    { amount: number },
    {
      authorization_url: string;
      access_code: string;
      reference: string;
    }
  >(`/api/v1/customer/wallet/add-funds`, "POST", {
    amount,
  });
}

export async function verifyWalletDeposit(reference: string) {
  const result = await authenticatedApiRequest<void, unknown>(
    `/api/v1/customer/wallet/verify-deposit/${encodeURIComponent(reference)}`,
    "GET",
  );
  if (result.success) {
    revalidatePath(`/user`, "layout");
  }
  return result;
}

export type WalletTransaction = {
  _id?: string;
  id?: string;
  type: "credit" | "debit" | string;
  status: "pending" | "success" | "failed" | string;
  amount: number;
  title?: string;
  description?: string;
  reference?: string;
  paymentMethod?: string;
  createdAt?: string;
  date?: string;
};

export type WalletTransactionsResponse = {
  total: number;
  page: number;
  limit: number;
  transactions?: WalletTransaction[];
  data?: WalletTransaction[];
};

export async function getWalletTransactions(params?: {
  type?: "credit" | "debit";
  status?: "pending" | "success" | "failed";
  limit?: number;
  page?: number;
}) {
  const searchParams = new URLSearchParams();
  if (params?.type) searchParams.set("type", params.type);
  if (params?.status) searchParams.set("status", params.status);
  if (params?.limit) searchParams.set("limit", String(params.limit));
  if (params?.page) searchParams.set("page", String(params.page));

  const query = searchParams.toString();
  return await authenticatedApiRequest<void, WalletTransactionsResponse>(
    `/api/v1/customer/wallet/transaction${query ? `?${query}` : ""}`,
    "GET",
  );
}

export async function setTransactionPin(payload: PinInput) {
  const validatedFields = pinSchema.safeParse(payload);

  if (!validatedFields.success) {
    return {
      success: false,
      message: "validation failed",
      errors: validatedFields.error.flatten().fieldErrors,
    };
  }

  const { pin } = validatedFields.data;
  return await authenticatedApiRequest<{ pin: number }, { success: boolean }>(
    `/api/v1/customer/wallet/set-transaction-pin`,
    "POST",
    { pin: Number(pin) },
  );
}

// ============================================VERIFY BANK=========================================

export async function verifyBankDetails(
  bankName: string,
  accountNumber: string,
) {
  return await authenticatedApiRequest<
    { bankName: string; accountNumber: string },
    { data?: { account_name?: string; accountName?: string } }
  >(`/api/v1/customer/account/verify-bank`, "POST", {
    bankName: bankName,
    accountNumber: accountNumber,
  });
}

// ============================================ADD BANK ACCOUNT=========================================

export async function addBankAccount(payload: BankAccountSchemaInput) {
  const validate = bankAccountSchema.safeParse(payload);
  if (!validate.success) {
    return {
      success: false,
      message: "validation failed",
      errors: validate.error.flatten().fieldErrors,
    };
  }
  console.log("validate from server", validate);
  revalidateTag("user-profile", "max");
  revalidatePath(`/user`, "layout");
  return await authenticatedApiRequest<BankAccountSchemaInput, void>(
    `/api/v1/customer/account/add-bank`,
    "POST",
    validate.data,
  );
}
