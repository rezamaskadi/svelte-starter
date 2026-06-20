import { COOKIES_SESSION } from "$lib/constants";
import type { Job } from "$lib/models/job/types";
import { deleteJobById, getJobById, putJobById } from "$lib/server/job/jobs";
import { json } from "@sveltejs/kit";

export const GET = async ({ cookies, params }) => {
  try {
    const token = cookies.get(COOKIES_SESSION) || "";
    const id = params.id || "";
    const response = await getJobById(token, id);

    if (response?.error) {
      return json(
        { error: true, message: response.message || "Failed to get job." },
        { status: 400 },
      );
    }

    return json({ ...response, error: false });
  } catch (err) {
    return json(
      { error: true, message: `Failed to get job: ${String(err)}` },
      { status: 500 },
    );
  }
};

export const PUT = async ({ request, cookies, params }) => {
  try {
    const token = cookies.get(COOKIES_SESSION) || "";
    const id = params.id || "";
    // TODO: Update job by id
    const body = (await request.json()) as Job;
    const response = await putJobById(token, id, body);

    if (response?.error) {
      return json(
        { error: true, message: response.message || "Failed to update job." },
        { status: 400 },
      );
    }

    return json({
      error: false,
      message: response?.message || "Job updated successfully.",
    });
  } catch (err) {
    return json(
      { error: true, message: `Failed to update job: ${String(err)}` },
      { status: 500 },
    );
  }
};

export const DELETE = async ({ cookies, params }) => {
  try {
    const token = cookies.get(COOKIES_SESSION) || "";
    const id = params.id || "";
    const response = await deleteJobById(token, id);

    if (response?.error) {
      return json(
        { error: true, message: response.message || "Failed to delete job." },
        { status: 400 },
      );
    }

    return json({
      error: false,
      message: response?.message || "Job deleted successfully.",
    });
  } catch (err) {
    return json(
      { error: true, message: `Failed to delete job: ${String(err)}` },
      { status: 500 },
    );
  }
};
