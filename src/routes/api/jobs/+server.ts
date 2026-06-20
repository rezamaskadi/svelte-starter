import { COOKIES_SESSION } from "$lib/constants";
import type { Job } from "$lib/models/job/types";
import { postJob } from "$lib/server/job/jobs";
import { json } from "@sveltejs/kit";

export const POST = async ({ request, cookies }) => {
  try {
    const token = cookies.get(COOKIES_SESSION) || "";
    const body = (await request.json()) as Job;
    const response = await postJob(token, body);

    if (response?.error) {
      return json(
        { error: true, message: response.message || "Failed to create job." },
        { status: 400 },
      );
    }

    return json({
      error: false,
      message: response?.message || "Job created successfully.",
    });
  } catch (err) {
    return json(
      { error: true, message: `Failed to create job: ${String(err)}` },
      { status: 500 },
    );
  }
};
