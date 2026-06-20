import { COOKIES_SESSION } from "$lib/constants";
import type { Employee as EmployeePage } from "$lib/models/employee/types";
import { getEmployeeById } from "$lib/server/employee/employees";

type EmployeeItem = EmployeePage["contents"][number];

const DEFAULT_EMPLOYEE = {} as EmployeeItem;

export const load = async ({ cookies, url }) => {
  const id = url.searchParams.get("id") || "";
  const session = cookies.get(COOKIES_SESSION) || "";

  try {
    const resp = await getEmployeeById(id, session);

    const raw = resp?.data as unknown;
    const maybeObj =
      raw && typeof raw === "object" ? (raw as Record<string, unknown>) : null;
    const employee =
      (maybeObj && "contents" in maybeObj
        ? (maybeObj.contents as EmployeeItem)
        : (raw as EmployeeItem)) || DEFAULT_EMPLOYEE;

    return {
      employee,
      error: resp?.error ?? false,
      message: resp?.message ?? null,
    };
  } catch (error) {
    return {
      employee: DEFAULT_EMPLOYEE,
      error: true,
      message: `Failed to load employee: ${String(error)}`,
    };
  }
};
