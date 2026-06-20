import type { RoleRequest } from "$lib/models/types";
import { ENUM_ACTIONS } from "$lib/constants";

export const createRole = async (payload: RoleRequest) => {
  try {
    const response = await fetch("/api/roles", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload),
    });

    const body = await response.json();

    if (!response.ok || body?.error) {
      throw new Error(body?.message ?? "Failed to create role.");
    }

    return body;
  } catch (error) {
    throw new Error(`Failed to create role: ${String(error)}`);
  }
};

export const updateRole = async (id: string, payload: RoleRequest) => {
  try {
    const response = await fetch(
      `/api/roles/${id}?action=${ENUM_ACTIONS.EDIT}`,
      {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      },
    );

    const body = await response.json();

    if (!response.ok || body?.error) {
      throw new Error(body?.message ?? "Failed to update role.");
    }

    return body;
  } catch (error) {
    throw new Error(`Failed to update role: ${String(error)}`);
  }
};

export const approveRole = async (id: string) => {
  try {
    const response = await fetch(
      `/api/roles/${id}?action=${ENUM_ACTIONS.APPROVE}`,
      {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
      },
    );

    const body = await response.json();

    if (!response.ok || body?.error) {
      throw new Error(body?.message ?? "Failed to update role.");
    }

    return body;
  } catch (error) {
    throw new Error(`Failed to update role: ${String(error)}`);
  }
};

export const rejectRole = async (id: string) => {
  try {
    const response = await fetch(
      `/api/roles/${id}?action=${ENUM_ACTIONS.REJECT}`,
      {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
      },
    );

    const body = await response.json();

    if (!response.ok || body?.error) {
      throw new Error(body?.message ?? "Failed to update role.");
    }

    return body;
  } catch (error) {
    throw new Error(`Failed to update role: ${String(error)}`);
  }
};

export const deleteRole = async (id: string) => {
  try {
    const response = await fetch(`/api/roles/${id}`, {
      method: "DELETE",
    });

    const body = await response.json();

    if (!response.ok || body?.error) {
      throw new Error(body?.message ?? "Failed to delete role.");
    }

    return body;
  } catch (error) {
    throw new Error(`Failed to delete role: ${String(error)}`);
  }
};
