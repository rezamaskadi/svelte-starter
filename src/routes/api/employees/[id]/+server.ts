import { COOKIES_SESSION, ENUM_ACTIONS } from "$lib/constants";
import type { EmployeeRequest } from "$lib/models/employee/types";
import {
  deleteEmployeeById,
  putEmployeeById,
} from "$lib/server/employee/employees";
import { json } from "@sveltejs/kit";

export const PUT = async ({ params, request, cookies, url }) => {
  try {
    const id = params.id || "";
    const action = url.searchParams.get("action") || ENUM_ACTIONS.EDIT;
    const body = (await request.json()) as Partial<EmployeeRequest>;
    const session = cookies.get(COOKIES_SESSION) || "";

    const response = await putEmployeeById(action, id, body, session);

    if (!response) {
      return json(
        { error: true, message: "No response from employee service" },
        { status: 500 },
      );
    }

    if (response?.error) {
      return json(
        {
          error: true,
          message: response.message || "Failed to update employee.",
        },
        { status: 400 },
      );
    }

    return json({
      error: false,
      message: response?.message || "Employee updated successfully.",
    });
  } catch (err) {
    return json(
      { error: true, message: `Failed to update employee: ${String(err)}` },
      { status: 500 },
    );
  }
};

export const DELETE = async ({ params, cookies }) => {
  try {
    const id = params.id || "";
    const session = cookies.get(COOKIES_SESSION) || "";
    const response = await deleteEmployeeById(id, session);

    if (!response) {
      return json(
        { error: true, message: "No response from employee service" },
        { status: 500 },
      );
    }

    if (response?.error) {
      return json(
        {
          error: true,
          message: response.message || "Failed to delete employee.",
        },
        { status: 400 },
      );
    }

    return json({
      error: false,
      message: response?.message || "Employee deleted successfully.",
    });
  } catch (err) {
    return json(
      { error: true, message: `Failed to delete employee: ${String(err)}` },
      { status: 500 },
    );
  }
};
