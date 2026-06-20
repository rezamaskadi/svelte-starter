import { ENUM_ACTIONS } from "$lib/constants";
import type { Job } from "$lib/models/job/types";
import { serverFetch } from "$lib/server/global/api-fetch";

interface JobResponse {
  data?: Job[];
  error: boolean;
  message?: string;
}

export const getJobs = async (
  token: string,
): Promise<JobResponse | undefined> => {
  try {
    // Make API request
    const response = await serverFetch(`/jobs`, {
      method: "GET",
      session: token,
    });

    if (!response.ok) {
      const ct = response.headers.get("content-type") ?? "";
      const msg = ct.includes("application/json")
        ? (await response.json())?.message
        : await response.text();
      return { error: true, message: msg || "get jobs failed" };
    }

    const data = await response.json();

    return { data, error: false };
  } catch (error) {
    return {
      error: true,
      message: `An error occurred during get jobs: ${String(error)}`,
    };
  }
};

export const getJobById = async (
  token: string,
  id: string,
): Promise<JobResponse | undefined> => {
  try {
    // Make API request
    const response = await serverFetch(`/jobs/${id}`, {
      method: "GET",
      session: token,
    });

    if (!response.ok) {
      const ct = response.headers.get("content-type") ?? "";
      const msg = ct.includes("application/json")
        ? (await response.json())?.message
        : await response.text();
      return { error: true, message: msg || "get job failed" };
    }

    const data = await response.json();
    return { data: data, error: false, message: "success" };
  } catch (error) {
    return {
      error: true,
      message: `An error occurred during get job: ${String(error)}`,
    };
  }
};

export const postJob = async (
  token: string,
  job: Job,
): Promise<JobResponse | undefined> => {
  try {
    // Make API request
    const response = await serverFetch(`/jobs`, {
      method: "POST",
      session: token,
      body: job,
    });

    if (!response.ok) {
      const ct = response.headers.get("content-type") ?? "";
      const msg = ct.includes("application/json")
        ? (await response.json())?.message
        : await response.text();
      return { error: true, message: msg || "post job failed" };
    }

    return { error: false, message: "success" };
  } catch (error) {
    return {
      error: true,
      message: `An error occurred during post job: ${String(error)}`,
    };
  }
};

export const putJobById = async (
  token: string,
  id: string,
  job: Job,
): Promise<JobResponse | undefined> => {
  try {
    // Make API request
    const response = await serverFetch(`/jobs/${id}/${ENUM_ACTIONS.EDIT}`, {
      method: "PUT",
      session: token,
      body: job,
    });

    if (!response.ok) {
      const ct = response.headers.get("content-type") ?? "";
      const msg = ct.includes("application/json")
        ? (await response.json())?.message
        : await response.text();
      return { error: true, message: msg || "edit job failed" };
    }

    return { error: false, message: "success" };
  } catch (error) {
    return {
      error: true,
      message: `An error occurred during edit job: ${String(error)}`,
    };
  }
};

export const deleteJobById = async (
  token: string,
  id: string,
): Promise<JobResponse | undefined> => {
  try {
    // Make API request
    const response = await serverFetch(`/jobs/${id}`, {
      method: "DELETE",
      session: token,
    });

    if (!response.ok) {
      const ct = response.headers.get("content-type") ?? "";
      const msg = ct.includes("application/json")
        ? (await response.json())?.message
        : await response.text();
      return { error: true, message: msg || "delete job failed" };
    }

    return { error: false, message: "success" };
  } catch (error) {
    return {
      error: true,
      message: `An error occurred during delete job: ${String(error)}`,
    };
  }
};
