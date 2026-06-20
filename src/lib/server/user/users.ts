import type { User, UserRequest } from "$lib/models/types";
import type { UserActivities } from "$lib/models/user/types";
import { serverFetch } from "$lib/server/global/api-fetch";

export interface UserData {
  contents?: User[];
  total_pages: number;
  total_elements: number;
  current_page: number;
}

export interface UserByIdData {
  contents?: User;
  total_pages: number;
  total_elements: number;
  current_page: number;
}

export interface UserResponse {
  data?: UserData;
  error: boolean;
  message?: string;
}

export interface UserByIdResponse {
  data?: UserByIdData;
  error: boolean;
  message?: string;
}

export interface EditUserByIdResponse {
  error: boolean;
  message?: string;
}

export interface UserActivitiesResponse {
  data?: UserActivities;
  error: boolean;
  message?: string;
}

// after login proses get profile and info and get access menu
export const getUsers = async (
  page: number,
  keyword: string,
  session?: string,
): Promise<UserResponse | undefined> => {
  try {
    const response = await serverFetch(
      `/users${page ? `?page=${page}` : ""}${keyword ? (page ? `&keyword=${keyword}` : `?keyword=${keyword}`) : ""}`,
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
      return { error: true, message: msg || "get user failed" };
    }

    const data = await response.json();
    return { data, error: false, message: "success" };
  } catch (error) {
    return {
      error: true,
      message: `An error occurred during get user: ${String(error)}`,
    };
  }
};

export const postUser = async (
  user: UserRequest,
  session?: string,
): Promise<UserResponse | undefined> => {
  try {
    const response = await serverFetch(`/users`, {
      method: "POST",
      session,
      body: user,
    });

    if (!response.ok) {
      const ct = response.headers.get("content-type") ?? "";
      const msg = ct.includes("application/json")
        ? (await response.json())?.message
        : await response.text();
      return { error: true, message: msg || "create user failed" };
    }

    return { error: false, message: "success" };
  } catch (error) {
    return {
      error: true,
      message: `An error occurred during create user: ${String(error)}`,
    };
  }
};

export const getUsersById = async (
  id: string,
  session?: string,
): Promise<UserByIdResponse | undefined> => {
  try {
    const response = await serverFetch(`/users/${id}`, {
      method: "GET",
      session,
    });

    if (!response.ok) {
      const ct = response.headers.get("content-type") ?? "";
      const msg = ct.includes("application/json")
        ? (await response.json())?.message
        : await response.text();
      return { error: true, message: msg || "get user failed" };
    }

    const data = await response.json();
    return { data, error: false, message: "success" };
  } catch (error) {
    return {
      error: true,
      message: `An error occurred during get user: ${String(error)}`,
    };
  }
};

export const putUserById = async (
  action: string,
  id: string,
  user?: UserRequest,
  session?: string,
): Promise<EditUserByIdResponse | undefined> => {
  try {
    const response = await serverFetch(`/users/${id}/${action}`, {
      method: "PUT",
      session,
      ...(user && { body: user }),
    });

    if (!response.ok) {
      return { error: true, message: "edit user failed" };
    }

    return { error: false, message: "success" };
  } catch (error) {
    return {
      error: true,
      message: `An error occurred during edit user: ${String(error)}`,
    };
  }
};

export const deleteUserById = async (
  id: string,
  session?: string,
): Promise<EditUserByIdResponse | undefined> => {
  try {
    const response = await serverFetch(`/users/${id}`, {
      method: "DELETE",
      session,
    });

    if (!response.ok) {
      return { error: true, message: "delete user failed" };
    }

    return { error: false, message: "success" };
  } catch (error) {
    return {
      error: true,
      message: `An error occurred during delete user: ${String(error)}`,
    };
  }
};

export const getActivities = async (
  pageParam: number,
  session?: string,
): Promise<UserActivitiesResponse | undefined> => {
  try {
    const response = await serverFetch(
      `/users/recent/activities${pageParam ? `?page=${pageParam}` : ""}`,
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
      return { error: true, message: msg || "get activities failed" };
    }

    const data = await response.json();
    return { data, error: false, message: "success" };
  } catch (error) {
    return {
      error: true,
      message: `An error occurred during get activities: ${String(error)}`,
    };
  }
};
