import { ENUM_ACTIONS } from "$lib/constants";
import type { Holiday } from "$lib/models/holiday/types";
import { serverFetch } from "$lib/server/global/api-fetch";

interface HolidayResponse {
  data?: Holiday[];
  error: boolean;
  message?: string;
}

export const getHolidays = async (
  token: string,
): Promise<HolidayResponse | undefined> => {
  try {
    // Make API request
    const response = await serverFetch(`/holidays`, {
      method: "GET",
      session: token,
    });

    if (!response.ok) {
      const ct = response.headers.get("content-type") ?? "";
      const msg = ct.includes("application/json")
        ? (await response.json())?.message
        : await response.text();
      return { error: true, message: msg || "get holidays failed" };
    }

    const data = await response.json();
    return { data, error: false };
  } catch (error) {
    return {
      error: true,
      message: `An error occurred during get holidays: ${String(error)}`,
    };
  }
};

export const getHolidayById = async (
  token: string,
  id: string,
): Promise<HolidayResponse | undefined> => {
  try {
    // Make API request
    const response = await serverFetch(`/holidays/${id}`, {
      method: "GET",
      session: token,
    });

    if (!response.ok) {
      const ct = response.headers.get("content-type") ?? "";
      const msg = ct.includes("application/json")
        ? (await response.json())?.message
        : await response.text();
      return { error: true, message: msg || "get holiday failed" };
    }

    const data = await response.json();
    return { data: data, error: false, message: "success" };
  } catch (error) {
    return {
      error: true,
      message: `An error occurred during get holiday: ${String(error)}`,
    };
  }
};

export const postHoliday = async (
  token: string,
  holiday: Holiday,
): Promise<HolidayResponse | undefined> => {
  try {
    // Make API request
    const response = await serverFetch(`/holidays`, {
      method: "POST",
      session: token,
      body: holiday,
    });

    if (!response.ok) {
      const ct = response.headers.get("content-type") ?? "";
      const msg = ct.includes("application/json")
        ? (await response.json())?.message
        : await response.text();
      return { error: true, message: msg || "post holiday failed" };
    }

    return { error: false, message: "success" };
  } catch (error) {
    return {
      error: true,
      message: `An error occurred during post holiday: ${String(error)}`,
    };
  }
};

export const putHolidayById = async (
  token: string,
  id: string,
  holiday: Holiday,
): Promise<HolidayResponse | undefined> => {
  try {
    // Make API request
    const response = await serverFetch(`/holidays/${id}/${ENUM_ACTIONS.EDIT}`, {
      method: "PUT",
      session: token,
      body: holiday,
    });

    if (!response.ok) {
      const ct = response.headers.get("content-type") ?? "";
      const msg = ct.includes("application/json")
        ? (await response.json())?.message
        : await response.text();
      return { error: true, message: msg || "edit holiday failed" };
    }

    return { error: false, message: "success" };
  } catch (error) {
    return {
      error: true,
      message: `An error occurred during edit holiday: ${String(error)}`,
    };
  }
};

export const deleteHolidayById = async (
  token: string,
  id: string,
): Promise<HolidayResponse | undefined> => {
  try {
    // Make API request
    const response = await serverFetch(`/holidays/${id}`, {
      method: "DELETE",
      session: token,
    });

    if (!response.ok) {
      const ct = response.headers.get("content-type") ?? "";
      const msg = ct.includes("application/json")
        ? (await response.json())?.message
        : await response.text();
      return { error: true, message: msg || "delete holiday failed" };
    }

    return { error: false, message: "success" };
  } catch (error) {
    return {
      error: true,
      message: `An error occurred during delete holiday: ${String(error)}`,
    };
  }
};
