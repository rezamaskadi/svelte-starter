import type { RoleRequest, UserMenu } from "$lib/models/types";
import { serverFetch } from "$lib/server/global/api-fetch";

export interface RoleLookup {
  id: string;
  name: string;
}
export interface Content {
  id: string;
  is_active: boolean;
  actions: string[];
  code: string;
  name: string;
  description: string;
  menus: UserMenu[];
  available_actions: string[];
  is_authority_by_menu: boolean;
}

export interface RoleData {
  contents: Content[];
  total_pages: number;
  total_elements: number;
  current_page: number;
}

export interface RoleResponse {
  data?: RoleData;
  error: boolean;
  message?: string;
}

export interface RoleLookupResponse {
  data?: RoleLookup[];
  error: boolean;
  message?: string;
}

export interface RolePostResponse {
  data?: unknown;
  error: boolean;
  message?: string;
}

// after login proses get profile and info and get access menu
export const getRoles = async (
  page: number = 1,
  keyword: string = "",
  session?: string,
): Promise<RoleResponse | undefined> => {
  try {
    const response = await serverFetch(
      `/roles?page=${page}&keyword=${keyword}`,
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

      return { error: true, message: msg || "get roles failed" };
    }

    const data = await response.json();

    return { data, error: false };
  } catch (error) {
    return {
      error: true,
      message: `An error occurred during get roles: ${String(error)}`,
    };
  }
};

export const getRoleMenus = async (
  roleId: string,
  session?: string,
): Promise<RoleResponse | undefined> => {
  try {
    const response = await serverFetch(`/roles/${roleId}`, {
      method: "GET",
      session,
    });

    if (!response.ok) {
      const ct = response.headers.get("content-type") ?? "";
      const msg = ct.includes("application/json")
        ? (await response.json())?.message
        : await response.text();

      return { error: true, message: msg || "get role menus failed" };
    }

    const data = await response.json();
    return { data, error: false };
  } catch (error) {
    return {
      error: true,
      message: `An error occurred during get role menus: ${String(error)}`,
    };
  }
};

// after login proses get profile and info and get access menu
export const getRolesLookup = async (
  session?: string,
): Promise<RoleLookupResponse | undefined> => {
  try {
    const response = await serverFetch(`/roles/lookup`, {
      method: "GET",
      session,
    });

    if (!response.ok) {
      const errorData = await response.json();
      return {
        error: true,
        message: errorData.message || "get role lookup failed",
      };
    }

    const data = await response.json();

    return { data, error: false };
  } catch (error) {
    return {
      error: true,
      message: `An error occurred during get roles lookup: ${String(error)}`,
    };
  }
};

export const postRole = async (
  role: RoleRequest,
  session?: string,
): Promise<RolePostResponse | undefined> => {
  try {
    const response = await serverFetch(`/roles`, {
      method: "POST",
      body: role,
      session,
    });

    if (!response.ok) {
      const ct = response.headers.get("content-type") ?? "";
      const msg = ct.includes("application/json")
        ? (await response.json())?.message
        : await response.text();

      return { error: true, message: msg || "create role failed" };
    }

    return { error: false, message: "success" };
  } catch (error) {
    return {
      error: true,
      message: `An error occurred during create role: ${String(error)}`,
    };
  }
};

export const putRole = async (
  action: string,
  roleId: string,
  role?: RoleRequest,
  session?: string,
): Promise<RolePostResponse | undefined> => {
  try {
    const response = await serverFetch(`/roles/${roleId}/${action}`, {
      method: "PUT",
      session,
      ...(role && { body: role }),
    });

    if (!response.ok) {
      const ct = response.headers.get("content-type") ?? "";
      const msg = ct.includes("application/json")
        ? (await response.json())?.message
        : await response.text();
      return { error: true, message: msg || "put role failed" };
    }
    return { error: false, message: "success" };
  } catch (error) {
    return {
      error: true,
      message: `An error occurred during put role: ${String(error)}`,
    };
  }
};

export const deleteRole = async (
  roleId: string,
  session?: string,
): Promise<RolePostResponse | undefined> => {
  try {
    const response = await serverFetch(`/roles/${roleId}`, {
      method: "DELETE",
      session,
    });

    if (!response.ok) {
      return { error: true, message: "delete role failed" };
    }
    return { error: false, message: "success" };
  } catch (error) {
    return {
      error: true,
      message: `An error occurred during delete role: ${String(error)}`,
    };
  }
};
