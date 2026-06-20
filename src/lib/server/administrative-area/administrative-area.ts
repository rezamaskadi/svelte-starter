import type { AdministrativeArea } from "$lib/models/administrative-area/types";
import { serverFetch } from "$lib/server/global/api-fetch";

export interface ApiResponse {
  data?: AdministrativeArea[];
  error?: boolean;
  message?: string;
}

export const getAdministrativeAreas = async (
  session?: string,
  id?: string,
): Promise<ApiResponse | undefined> => {
  try {
    const response = await serverFetch(
      `/administrative_areas${id ? `?parent_id=${id}` : ""}`,
      {
        method: "GET",
        session,
      },
    );

    if (!response.ok) {
      const ct = response.headers.get("content-type") ?? "";
      const msg = ct.includes("application/json")
        ? (await response.json())?.message
        : await response.text();
      return { error: true, message: msg || "get administrative area failed" };
    }

    const data = await response.json();

    return { data, error: false };
  } catch (error) {
    return {
      error: true,
      message: `An error occurred during get administrative area: ${String(error)}`,
    };
  }
};

export const getAdministrativeAreaParents = async (
  session?: string,
  id?: string,
): Promise<ApiResponse | undefined> => {
  try {
    const response = await serverFetch(`/administrative_areas/${id}/parents`, {
      method: "GET",
      session,
    });

    if (!response.ok) {
      const ct = response.headers.get("content-type") ?? "";
      const msg = ct.includes("application/json")
        ? (await response.json())?.message
        : await response.text();
      return { error: true, message: msg || "get administrative area failed" };
    }

    const data = await response.json();

    return { data, error: false };
  } catch (error) {
    return {
      error: true,
      message: `An error occurred during get administrative area: ${String(error)}`,
    };
  }
};
