import { COOKIES_SESSION } from "$lib/constants";
import type { Employee } from "$lib/models/employee/types";
import type { User } from "$lib/models/types";
import { getEmployees } from "$lib/server/employee/employees";
import { getUsers, type UserData } from "$lib/server/user/users";

type EmployeeItem = Employee["contents"][number];

export const load = async ({ cookies, url }) => {
  const session = cookies.get(COOKIES_SESSION) || "";
  const keyword = url.searchParams.get("keyword") || "";
  const page = Number(url.searchParams.get("page")) || 1;
  const activeTab = url.searchParams.get("activeTab") || "employees";

  try {
    const [userResponse, employeeResponse] = await Promise.all([
      getUsers(page, keyword, session),
      getEmployees(page, keyword, session),
    ]);
    const pageDataEmployee = employeeResponse?.data as Employee | undefined;
    const pageDataUser = userResponse?.data as UserData | undefined;

    return {
      employees: (pageDataEmployee?.contents ?? []) as EmployeeItem[],
      users: (pageDataUser?.contents ?? []) as User[],
      totalElements:
        activeTab === "employees"
          ? (pageDataEmployee?.total_elements ?? 0)
          : (pageDataUser?.total_elements ?? 0),
      totalPages:
        activeTab === "employees"
          ? (pageDataEmployee?.total_pages ?? 0)
          : (pageDataUser?.total_pages ?? 0),
      error:
        activeTab === "employees"
          ? (employeeResponse?.error ?? false)
          : (userResponse?.error ?? false),
      message:
        activeTab === "employees"
          ? (employeeResponse?.message ?? null)
          : (userResponse?.message ?? null),
    };
  } catch (error) {
    return {
      employees: [] as EmployeeItem[],
      users: [] as User[],
      error: true,
      message: `Failed to load employees & users: ${String(error)}`,
    };
  }
};
