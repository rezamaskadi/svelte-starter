import type { LocationRequest } from "$lib/models/location/types";

export const createLocation = async (payload: LocationRequest) => {
  try {
    console.log("Payload =====>", payload);
    const response = await fetch("/api/locations", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload),
    });

    const body = await response.json();

    if (!response.ok || body?.error) {
      throw new Error(body?.message ?? "Failed to create location.");
    }

    return body;
  } catch (error) {
    throw new Error(`Failed to create location: ${String(error)}`);
  }
};

export const editLocation = async (
  id: string,
  payload: Partial<LocationRequest>,
) => {
  try {
    const response = await fetch(`/api/locations/${id}`, {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload),
    });

    const body = await response.json();

    if (!response.ok || body?.error) {
      throw new Error(body?.message ?? "Failed to update location.");
    }

    return body;
  } catch (error) {
    throw new Error(`Failed to update location: ${String(error)}`);
  }
};

export const getLocation = async (id: string) => {
  try {
    const response = await fetch(`/api/locations/${id}`, {
      method: "GET",
      headers: { "Content-Type": "application/json" },
    });

    const body = await response.json();

    if (!response.ok || body?.error) {
      throw new Error(body?.message ?? "Failed to get location.");
    }

    return body;
  } catch (error) {
    throw new Error(`Failed to get location: ${String(error)}`);
  }
};

export const deleteLocation = async (id: string) => {
  try {
    const response = await fetch(`/api/locations/${id}`, {
      method: "DELETE",
      headers: { "Content-Type": "application/json" },
    });

    const body = await response.json();

    if (!response.ok || body?.error) {
      throw new Error(body?.message ?? "Failed to delete location.");
    }

    return body;
  } catch (error) {
    throw new Error(`Failed to delete location: ${String(error)}`);
  }
};
