import { ENUM_ACTIONS } from "$lib/constants";
import type { EmployeeRequest } from "$lib/models/employee/types";

export const createEmployee = async (
  id: string,
  payload: Partial<EmployeeRequest>,
) => {
  try {
    const response = await fetch(
      `/api/employees/${id}?action=${ENUM_ACTIONS.CREATE}`,
      {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      },
    );

    const body = await response.json();

    if (!response.ok || body?.error) {
      throw new Error(body?.message ?? "Failed to update employee.");
    }

    return body;
  } catch (error) {
    throw new Error(`Failed to update employee: ${String(error)}`);
  }
};

export const editEmployee = async (
  id: string,
  payload: Partial<EmployeeRequest>,
) => {
  try {
    const response = await fetch(
      `/api/employees/${id}?action=${ENUM_ACTIONS.EDIT}`,
      {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      },
    );

    const body = await response.json();

    if (!response.ok || body?.error) {
      throw new Error(body?.message ?? "Failed to update employee.");
    }

    return body;
  } catch (error) {
    throw new Error(`Failed to update employee: ${String(error)}`);
  }
};

export const deleteEmployee = async (id: string) => {
  try {
    const response = await fetch(`/api/employees/${id}`, {
      method: "DELETE",
      headers: { "Content-Type": "application/json" },
    });

    const body = await response.json();

    if (!response.ok || body?.error) {
      throw new Error(body?.message ?? "Failed to delete employee.");
    }

    return body;
  } catch (error) {
    throw new Error(`Failed to delete employee: ${String(error)}`);
  }
};
