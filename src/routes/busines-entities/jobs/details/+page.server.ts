import { COOKIES_SESSION } from "$lib/constants";
import type { Job } from "$lib/models/job/types";
import { getJobById } from "$lib/server/job/jobs";

export const load = async ({ cookies, url }) => {
  const token = cookies.get(COOKIES_SESSION) || "";
  const id = url.searchParams.get("id") || "";

  let job: Job | null = null;
  let error = false;
  let message = "";

  try {
    const jobResponse = await getJobById(token, id);

    if (jobResponse && !jobResponse.error && jobResponse.data) {
      job = jobResponse.data as unknown as Job;
    } else {
      error = true;
      message = jobResponse?.message || "Failed to load job";
    }
  } catch (e) {
    error = true;
    message = `Failed to load data: ${String(e)}`;
  }

  return {
    job,
    error,
    message,
  };
};
