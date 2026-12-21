"use server";

import { authenticatedApiRequest } from "@/lib/helpers/fetch/authenticatedApiRequest";
import {
  identitySchema,
  proofOfAddressSchema,
  type IdentityInput,
} from "@/lib/validators/kycSchema";

export async function submitIdentity(payload: IdentityInput) {
  try {
    const validated = identitySchema.safeParse(payload);
    if (!validated.success) {
      console.log("kyc doc failed: ", validated);
      return {
        success: false,
        status: "error",
        message: validated.error.issues[0].message,
      };
    }

    return authenticatedApiRequest(
      "/api/v1/customer/kyc/identity",
      "POST",
      validated.data,
    );
  } catch (error) {
    console.log(error);
  }
}

export async function submitProofOfAddress(payload: FormData) {
  try {
    const validated = proofOfAddressSchema.safeParse(payload.getAll("file"));
    if (!validated.success) {
      return {
        success: false,
        status: "error",
        message: validated.error.issues[0].message,
      };
    }

    const body = new FormData();
    for (const file of validated.data) body.append("file", file);
    return authenticatedApiRequest(
      "/api/v1/customer/kyc/proof-of-address",
      "POST",
      body,
    );
  } catch (error) {
    console.log(error);
  }
}

export async function submitLiveness(payload: FormData) {
  try {
    const file = payload.get("video");
    if (!(file instanceof File) || file.size === 0) {
      return {
        success: false,
        status: "error",
        message: "Please select or record a liveness video.",
      };
    }

    const allowedTypes = [
      "video/mp4",
      "video/quicktime",
      "video/x-msvideo",
      "video/webm",
    ];
    if (file.type && !allowedTypes.includes(file.type)) {
      return {
        success: false,
        status: "error",
        message: "Only MP4, MOV, AVI, and WebM videos are supported.",
      };
    }

    if (file.size > 5 * 1024 * 1024) {
      return {
        success: false,
        status: "error",
        message: "Video must be 5 MB or smaller.",
      };
    }

    const body = new FormData();
    body.append("video", file);
    return authenticatedApiRequest("/api/v1/customer/kyc/liveness", "POST", body);
  } catch (error) {
    console.log(error);
    return {
      success: false,
      status: "error",
      message: "Failed to upload liveness video.",
    };
  }
}
