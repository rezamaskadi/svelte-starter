import type { JobRequest } from "$lib/models/job/types";

export const createJob = async (payload: JobRequest) => {
  try {
    const response = await fetch("/api/jobs", {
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

export const editJob = async (id: string, payload: Partial<JobRequest>) => {
  try {
    const response = await fetch(`/api/jobs/${id}`, {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload),
    });

    const body = await response.json();

    if (!response.ok || body?.error) {
      throw new Error(body?.message ?? "Failed to update job.");
    }

    return body;
  } catch (error) {
    throw new Error(`Failed to update job: ${String(error)}`);
  }
};

export const getJob = async (id: string) => {
  try {
    const response = await fetch(`/api/jobs/${id}`, {
      method: "GET",
      headers: { "Content-Type": "application/json" },
    });

    const body = await response.json();

    if (!response.ok || body?.error) {
      throw new Error(body?.message ?? "Failed to get job.");
    }

    return body;
  } catch (error) {
    throw new Error(`Failed to get job: ${String(error)}`);
  }
};

export const deleteJob = async (id: string) => {
  try {
    const response = await fetch(`/api/jobs/${id}`, {
      method: "DELETE",
      headers: { "Content-Type": "application/json" },
    });

    const body = await response.json();

    if (!response.ok || body?.error) {
      throw new Error(body?.message ?? "Failed to delete job.");
    }

    return body;
  } catch (error) {
    throw new Error(`Failed to delete job: ${String(error)}`);
  }
};
