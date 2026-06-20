import type { Employee, EmployeeRequest } from "$lib/models/employee/types";
import { serverFetch } from "$lib/server/global/api-fetch";

export type EmployeeItem = Employee["contents"][number];

export interface EmployeeResponse {
  data?: Employee;
  error: boolean;
  message?: string;
}

export interface EmployeeByIdResponse {
  data?: EmployeeItem;
  error: boolean;
  message?: string;
}

export interface EditEmployeeByIdResponse {
  error: boolean;
  message?: string;
}

// export const createEmployeeById = async (
//   action: string,
//   id: string,
//   employee?: Partial<EmployeeRequest>,
//   session?: string,
// ): Promise<EditEmployeeByIdResponse | undefined> => {
//   try {
//     const response = await serverFetch(`/employees/${id}/${action}`, {
//       method: "POST",
//       session,
//       ...(employee && { body: employee }),
//     });

//     if (!response.ok) {
//       return { error: true, message: "edit employee failed" };
//     }

//     return { error: false, message: "success" };
//   } catch (error) {
//     return {
//       error: true,
//       message: `An error occurred during edit employee: ${String(error)}`,
//     };
//   }
// };

export const getEmployees = async (
  page: number,
  keyword: string,
  session?: string,
): Promise<EmployeeResponse | undefined> => {
  try {
    const response = await serverFetch(
      `/employees${page ? `?page=${page}` : ""}${keyword ? (page ? `&keyword=${keyword}` : `?keyword=${keyword}`) : ""}`,
      {
        method: "GET",
        session,
      },
    );

    if (!response.ok) {
      const ct = response.headers.get("content-type") ?? "";
      const msg = ct.includes("application/json")
        ? (await response.json())?.message
        : await response.text();
      return { error: true, message: msg || "get employee failed" };
    }

    const data = await response.json();
    return { data, error: false, message: "success" };
  } catch (error) {
    return {
      error: true,
      message: `An error occurred during get employee: ${String(error)}`,
    };
  }
};

export const getEmployeeById = async (
  id: string,
  session?: string,
): Promise<EmployeeByIdResponse | undefined> => {
  try {
    const response = await serverFetch(`/employees/${id}`, {
      method: "GET",
      session,
    });

    console.log("response =====>", response);

    if (!response.ok) {
      const ct = response.headers.get("content-type") ?? "";
      const msg = ct.includes("application/json")
        ? (await response.json())?.message
        : await response.text();
      return { error: true, message: msg || "get employee failed" };
    }

    const data = await response.json();

    console.log("data =====>", data);
    return { data, error: false, message: "success" };
  } catch (error) {
    return {
      error: true,
      message: `An error occurred during get employee: ${String(error)}`,
    };
  }
};

export const putEmployeeById = async (
  action: string,
  id: string,
  employee?: Partial<EmployeeRequest>,
  session?: string,
): Promise<EditEmployeeByIdResponse | undefined> => {
  try {
    const response = await serverFetch(`/employees/${id}/${action}`, {
      method: "PUT",
      session,
      ...(employee && { body: employee }),
    });

    if (!response.ok) {
      return { error: true, message: "edit employee failed" };
    }

    return { error: false, message: "success" };
  } catch (error) {
    return {
      error: true,
      message: `An error occurred during edit employee: ${String(error)}`,
    };
  }
};

export const deleteEmployeeById = async (
  id: string,
  session?: string,
): Promise<EditEmployeeByIdResponse | undefined> => {
  try {
    const response = await serverFetch(`/employees/${id}`, {
      method: "DELETE",
      session,
    });

    if (!response.ok) {
      return { error: true, message: "delete employee failed" };
    }

    return { error: false, message: "success" };
  } catch (error) {
    return {
      error: true,
      message: `An error occurred during delete employee: ${String(error)}`,
    };
  }
};
