import type { MenuRequest } from "$lib/models/types";

export const createMenu = async (payload: MenuRequest) => {
  try {
    const response = await fetch("/api/menus", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload),
    });

    const body = await response.json();

    if (!response.ok || body?.error) {
      throw new Error(body?.message ?? "Failed to create menu.");
    }

    return body;
  } catch (error) {
    throw new Error(`Failed to create menu: ${String(error)}`);
  }
};
