import { ENUM_ACTIONS } from "$lib/constants";
import type { Location } from "$lib/models/location/types";
import { serverFetch } from "$lib/server/global/api-fetch";

interface LocationResponse {
  data?: Location[];
  error: boolean;
  message?: string;
}

export const getLocations = async (
  token: string,
  keyword?: string,
): Promise<LocationResponse | undefined> => {
  try {
    // Make API request
    const response = await serverFetch(
      `/locations${keyword ? `?keyword=${keyword || ""}` : ""}`,
      {
        method: "GET",
        session: token,
      },
    );

    if (!response.ok) {
      const ct = response.headers.get("content-type") ?? "";
      const msg = ct.includes("application/json")
        ? (await response.json())?.message
        : await response.text();
      return { error: true, message: msg || "get locations failed" };
    }

    const data = await response.json();

    return { data, error: false };
  } catch (error) {
    return {
      error: true,
      message: `An error occurred during get locations: ${String(error)}`,
    };
  }
};

export const getLocationById = async (
  token: string,
  id: string,
): Promise<LocationResponse | undefined> => {
  try {
    // Make API request
    const response = await serverFetch(`/locations/${id}`, {
      method: "GET",
      session: token,
    });

    if (!response.ok) {
      const ct = response.headers.get("content-type") ?? "";
      const msg = ct.includes("application/json")
        ? (await response.json())?.message
        : await response.text();
      return { error: true, message: msg || "get location failed" };
    }

    const data = await response.json();
    return { data: data, error: false, message: "success" };
  } catch (error) {
    return {
      error: true,
      message: `An error occurred during get location: ${String(error)}`,
    };
  }
};

export const postLocation = async (
  token: string,
  location: Location,
): Promise<LocationResponse | undefined> => {
  try {
    const responseLocation = await serverFetch(`/locations`, {
      method: "POST",
      session: token,
      body: location,
    });

    if (!responseLocation.ok) {
      const ct = responseLocation.headers.get("content-type") ?? "";
      const msg = ct.includes("application/json")
        ? (await responseLocation.json())?.message
        : await responseLocation.text();
      return { error: true, message: msg || "post location failed" };
    }

    return { error: false, message: "success" };
  } catch (error) {
    return {
      error: true,
      message: `An error occurred during post location: ${String(error)}`,
    };
  }
};

export const putLocationById = async (
  token: string,
  id: string,
  location: Location,
): Promise<LocationResponse | undefined> => {
  try {
    // Make API request
    const response = await serverFetch(
      `/locations/${id}/${ENUM_ACTIONS.EDIT}`,
      {
        method: "PUT",
        session: token,
        body: location,
      },
    );

    if (!response.ok) {
      const ct = response.headers.get("content-type") ?? "";
      const msg = ct.includes("application/json")
        ? (await response.json())?.message
        : await response.text();
      return { error: true, message: msg || "edit location failed" };
    }

    return { error: false, message: "success" };
  } catch (error) {
    return {
      error: true,
      message: `An error occurred during edit location: ${String(error)}`,
    };
  }
};

export const deleteLocationById = async (
  token: string,
  id: string,
): Promise<LocationResponse | undefined> => {
  try {
    // Make API request
    const response = await serverFetch(`/locations/${id}`, {
      method: "DELETE",
      session: token,
    });

    if (!response.ok) {
      const ct = response.headers.get("content-type") ?? "";
      const msg = ct.includes("application/json")
        ? (await response.json())?.message
        : await response.text();
      return { error: true, message: msg || "delete location failed" };
    }

    return { error: false, message: "success" };
  } catch (error) {
    return {
      error: true,
      message: `An error occurred during delete location: ${String(error)}`,
    };
  }
};
