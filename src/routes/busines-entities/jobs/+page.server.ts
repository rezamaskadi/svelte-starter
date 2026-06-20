import { COOKIES_SESSION } from "$lib/constants";
import type { Job } from "$lib/models/job/types";
import { getJobs } from "$lib/server/job/jobs";

const DEFAULT_JOB_DATA: Job[] = [];

export const load = async ({ cookies }) => {
  const token = cookies.get(COOKIES_SESSION) || "";

  try {
    const response = await getJobs(token);
    return {
      jobs: response?.data ?? DEFAULT_JOB_DATA,
      error: response?.error ?? false,
      message: response?.message ?? null,
    };
  } catch (error) {
    return {
      error: true,
      message: `Failed to load jobs: ${String(error)}`,
    };
  }
};
