import type { Organization } from "$lib/models/organization/types";

export const createOrganization = async (payload: Organization) => {
  try {
    const response = await fetch("/api/organizations", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload),
    });

    const body = await response.json();

    if (!response.ok || body?.error) {
      throw new Error(body?.message ?? "Failed to create job.");
    }

    return body;
  } catch (error) {
    throw new Error(`Failed to create job: ${String(error)}`);
  }
};

export const editOrganization = async (
  id: string,
  payload: Partial<Organization>,
) => {
  try {
    const response = await fetch(`/api/organizations/${id}`, {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload),
    });

    const body = await response.json();

    if (!response.ok || body?.error) {
      throw new Error(body?.message ?? "Failed to update organization.");
    }

    return body;
  } catch (error) {
    throw new Error(`Failed to update organization: ${String(error)}`);
  }
};

export const getOrganization = async (id: string) => {
  try {
    const response = await fetch(`/api/organizations/${id}`, {
      method: "GET",
      headers: { "Content-Type": "application/json" },
    });

    const body = await response.json();

    if (!response.ok || body?.error) {
      throw new Error(body?.message ?? "Failed to get organization.");
    }

    return body;
  } catch (error) {
    throw new Error(`Failed to get organization: ${String(error)}`);
  }
};

export const deleteOrganization = async (id: string) => {
  try {
    const response = await fetch(`/api/organizations/${id}`, {
      method: "DELETE",
      headers: { "Content-Type": "application/json" },
    });

    const body = await response.json();

    if (!response.ok || body?.error) {
      throw new Error(body?.message ?? "Failed to delete organization.");
    }

    return body;
  } catch (error) {
    throw new Error(`Failed to delete organization: ${String(error)}`);
  }
};
