import { ENUM_ACTIONS } from "$lib/constants";
import type { Organization } from "$lib/models/organization/types";
import { serverFetch } from "$lib/server/global/api-fetch";

interface OrganizationResponse {
  data?: Organization[];
  error: boolean;
  message?: string;
}

export const getOrganizations = async (
  token: string,
  keyword?: string,
  locationId?: string,
): Promise<OrganizationResponse | undefined> => {
  try {
    // Make API request
    const response = await serverFetch(
      `/organizations${keyword ? `?keyword=${keyword || ""}` : ""}${
        locationId
          ? keyword
            ? `&locationId=${locationId || ""}`
            : `?locationId=${locationId || ""}`
          : ""
      }`,
      {
        method: "GET",
        session: token,
      },
    );

    if (!response.ok) {
      const ct = response.headers.get("content-type") ?? "";
      const msg = ct.includes("application/json")
        ? (await response.json())?.message
        : await response.text();
      return { error: true, message: msg || "get organization failed" };
    }

    const data = await response.json();

    return { data, error: false };
  } catch (error) {
    return {
      error: true,
      message: `An error occurred during get organizations: ${String(error)}`,
    };
  }
};

export const getOrganizationById = async (
  token: string,
  id: string,
): Promise<OrganizationResponse | undefined> => {
  try {
    // Make API request
    const response = await serverFetch(`/organizations/${id}`, {
      method: "GET",
      session: token,
    });

    if (!response.ok) {
      const ct = response.headers.get("content-type") ?? "";
      const msg = ct.includes("application/json")
        ? (await response.json())?.message
        : await response.text();
      return { error: true, message: msg || "get organization failed" };
    }

    const data = await response.json();
    return { data: data, error: false, message: "success" };
  } catch (error) {
    return {
      error: true,
      message: `An error occurred during get organization: ${String(error)}`,
    };
  }
};

export const postOrganization = async (
  token: string,
  organization: Organization,
): Promise<OrganizationResponse | undefined> => {
  try {
    // Make API request
    const response = await serverFetch(`/organizations`, {
      method: "POST",
      session: token,
      body: organization,
    });

    if (!response.ok) {
      const ct = response.headers.get("content-type") ?? "";
      const msg = ct.includes("application/json")
        ? (await response.json())?.message
        : await response.text();
      return { error: true, message: msg || "post organization failed" };
    }

    return { error: false, message: "success" };
  } catch (error) {
    return {
      error: true,
      message: `An error occurred during post organization: ${String(error)}`,
    };
  }
};

export const putOrganizationById = async (
  token: string,
  id: string,
  organization: Organization,
): Promise<OrganizationResponse | undefined> => {
  try {
    // Make API request
    const response = await serverFetch(
      `/organizations/${id}/${ENUM_ACTIONS.EDIT}`,
      {
        method: "PUT",
        session: token,
        body: organization,
      },
    );

    if (!response.ok) {
      const ct = response.headers.get("content-type") ?? "";
      const msg = ct.includes("application/json")
        ? (await response.json())?.message
        : await response.text();
      return { error: true, message: msg || "post organization failed" };
    }

    return { error: false, message: "success" };
  } catch (error) {
    return {
      error: true,
      message: `An error occurred during edit organization: ${String(error)}`,
    };
  }
};

export const deleteOrganizationById = async (
  token: string,
  id: string,
): Promise<OrganizationResponse | undefined> => {
  try {
    // Make API request
    const response = await serverFetch(`/organizations/${id}`, {
      method: "DELETE",
      session: token,
    });

    if (!response.ok) {
      const ct = response.headers.get("content-type") ?? "";
      const msg = ct.includes("application/json")
        ? (await response.json())?.message
        : await response.text();
      return { error: true, message: msg || "delete organization failed" };
    }

    return { error: false, message: "success" };
  } catch (error) {
    return {
      error: true,
      message: `An error occurred during delete organization: ${String(error)}`,
    };
  }
};
