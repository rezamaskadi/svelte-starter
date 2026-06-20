import { serverFetch } from "$lib/server/global/api-fetch";
export interface ImageFetchResponse {
  data?: Blob;
  contentType?: string;
  error: boolean;
  message?: string;
}

export interface ImageUploadResponse {
  data?: unknown;
  contentType?: string;
  error: boolean;
  message?: string;
}

/**
 * Build absolute image URL for direct usage in <img src> when appropriate.
 */
export const buildImageUrl = (id: string): string => {
  // Keep absolute URL helper for client-side image tags when needed.
  // This still uses the environment base URL directly.
  // If you prefer proxying via /api/images?id=..., use that instead.
  type GlobalWithProcessEnv = typeof globalThis & {
    process?: { env?: { VITE_BACKEND_URL?: string } };
  };
  const BACKEND_BASE_URL =
    (globalThis as GlobalWithProcessEnv).process?.env?.VITE_BACKEND_URL ?? "";
  return `${BACKEND_BASE_URL}/images/${id}`;
};

/**
 * GET /images/{id}
 * Fetches an image as Blob. Includes Authorization via Bearer token.
 */
export const getImage = async (
  id: string,
  session?: string,
): Promise<ImageFetchResponse | undefined> => {
  try {
    const response = await serverFetch(`/images/${id}`, {
      method: "GET",
      headers: { Accept: "image/*" },
      session,
    });

    if (!response.ok) {
      const ct = response.headers.get("content-type") ?? "";
      let message: string | undefined;
      if (ct.includes("application/json")) {
        try {
          const err = await response.json();
          message = err?.message;
        } catch {
          message = undefined;
        }
      } else {
        message = await response.text();
      }
      return { error: true, message: message || "get image failed" };
    }

    const contentType = response.headers.get("content-type") ?? undefined;
    const blob = await response.blob();
    return { data: blob, contentType, error: false };
  } catch (error) {
    return {
      error: true,
      message: `An error occurred during get image: ${String(error)}`,
    };
  }
};

/**
 * POST /users/image
 * Upload an image using Blob as request body.
 * - Validates max size 1MB
 * - Ensures Content-Type is image/* (uses Blob.type if available)
 */
export const uploadUserImage = async (
  image: Blob,
  filename?: string,
  session?: string,
): Promise<ImageUploadResponse | undefined> => {
  try {
    if (!image) {
      return { error: true, message: "No image provided" };
    }

    const sizeLimit = 1024 * 1024; // 1MB
    if (image.size > sizeLimit) {
      return { error: true, message: "Image size exceeds 1MB limit" };
    }

    const type = image.type || "application/octet-stream";
    if (!type.startsWith("image/")) {
      return { error: true, message: "Invalid image type; must be image/*" };
    }

    const inferExt = (mime: string): string => {
      if (mime.includes("png")) return "png";
      if (mime.includes("jpeg") || mime.includes("jpg")) return "jpg";
      if (mime.includes("webp")) return "webp";
      if (mime.includes("gif")) return "gif";
      return "bin";
    };
    const safeFilename = filename || `upload.${inferExt(type)}`;

    const formData = new FormData();
    formData.append("image", image, safeFilename);

    const response = await serverFetch(`/users/image`, {
      method: "POST",
      session,
      body: formData,
      contentType: "multipart/form-data",
    });

    if (!response.ok) {
      const ct = response.headers.get("content-type") ?? "";
      let message: string | undefined;
      if (ct.includes("application/json")) {
        try {
          const err = await response.json();
          message = err?.message;
        } catch {
          message = undefined;
        }
      } else {
        message = await response.text();
      }
      return { error: true, message: message || "upload image failed" };
    }

    const respContentType = response.headers.get("content-type") ?? "";
    let data: { image?: string } = {};
    if (respContentType.includes("application/json")) {
      data = await response.json();
    } else {
      const text = await response.text();
      data = { image: text };
    }

    return { data: data.image || "", contentType: type, error: false };
  } catch (error) {
    return {
      error: true,
      message: `An error occurred during upload image: ${String(error)}`,
    };
  }
};
