import type { Holiday } from "$lib/models/types";

export const createHoliday = async (payload: Holiday) => {
  try {
    const response = await fetch("/api/holidays", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload),
    });

    const body = await response.json();

    if (!response.ok || body?.error) {
      throw new Error(body?.message ?? "Failed to create holiday.");
    }

    return body;
  } catch (error) {
    throw new Error(`Failed to create holiday: ${String(error)}`);
  }
};

export const editHoliday = async (id: string, payload: Partial<Holiday>) => {
  try {
    const response = await fetch(`/api/holidays/${id}`, {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload),
    });

    const body = await response.json();

    if (!response.ok || body?.error) {
      throw new Error(body?.message ?? "Failed to update holiday.");
    }

    return body;
  } catch (error) {
    throw new Error(`Failed to update holiday: ${String(error)}`);
  }
};

export const getHoliday = async (id: string) => {
  try {
    const response = await fetch(`/api/holidays/${id}`, {
      method: "GET",
      headers: { "Content-Type": "application/json" },
    });

    const body = await response.json();

    if (!response.ok || body?.error) {
      throw new Error(body?.message ?? "Failed to get holiday.");
    }

    return body;
  } catch (error) {
    throw new Error(`Failed to get holiday: ${String(error)}`);
  }
};

export const deleteHoliday = async (id: string) => {
  try {
    const response = await fetch(`/api/holidays/${id}`, {
      method: "DELETE",
      headers: { "Content-Type": "application/json" },
    });

    const body = await response.json();

    if (!response.ok || body?.error) {
      throw new Error(body?.message ?? "Failed to delete holiday.");
    }

    return body;
  } catch (error) {
    throw new Error(`Failed to delete holiday: ${String(error)}`);
  }
};
