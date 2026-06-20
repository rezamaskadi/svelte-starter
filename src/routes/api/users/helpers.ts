import { ENUM_ACTIONS } from "$lib/constants";
import type { UserRequest } from "$lib/models/types";

export const createUser = async (payload: UserRequest) => {
  try {
    const response = await fetch("/api/users", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload),
    });

    const body = await response.json();

    if (!response.ok || body?.error) {
      throw new Error(body?.message ?? "Failed to create user.");
    }

    return body;
  } catch (error) {
    throw new Error(`Failed to create user: ${String(error)}`);
  }
};

export const editUser = async (id: string, payload: Partial<UserRequest>) => {
  try {
    const response = await fetch(
      `/api/users/${id}?action=${ENUM_ACTIONS.EDIT}`,
      {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      },
    );

    const body = await response.json();

    if (!response.ok || body?.error) {
      throw new Error(body?.message ?? "Failed to update user.");
    }

    return body;
  } catch (error) {
    throw new Error(`Failed to update user: ${String(error)}`);
  }
};

export const deleteUser = async (id: string) => {
  try {
    const response = await fetch(`/api/users/${id}`, {
      method: "DELETE",
      headers: { "Content-Type": "application/json" },
    });

    const body = await response.json();

    if (!response.ok || body?.error) {
      throw new Error(body?.message ?? "Failed to delete user.");
    }

    return body;
  } catch (error) {
    throw new Error(`Failed to delete user: ${String(error)}`);
  }
};

export const approveUser = async (id: string) => {
  try {
    const response = await fetch(
      `/api/users/${id}?action=${ENUM_ACTIONS.APPROVE}`,
      {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
      },
    );

    const body = await response.json();

    if (!response.ok || body?.error) {
      throw new Error(body?.message ?? "Failed to approve user.");
    }

    return body;
  } catch (error) {
    throw new Error(`Failed to approve user: ${String(error)}`);
  }
};

export const rejectUser = async (id: string) => {
  try {
    const response = await fetch(
      `/api/users/${id}?action=${ENUM_ACTIONS.REJECT}`,
      {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
      },
    );

    const body = await response.json();

    if (!response.ok || body?.error) {
      throw new Error(body?.message ?? "Failed to reject user.");
    }

    return body;
  } catch (error) {
    throw new Error(`Failed to reject user: ${String(error)}`);
  }
};
