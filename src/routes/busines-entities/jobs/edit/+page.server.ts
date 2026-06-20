import { COOKIES_SESSION } from "$lib/constants";
import type { Job } from "$lib/models/job/types";
import type { Organization } from "$lib/models/organization/types";
import { getJobById } from "$lib/server/job/jobs";
import { getOrganizations } from "$lib/server/organization/organizations";
import { getRolesLookup } from "$lib/server/role/roles";

export const load = async ({ cookies, url }) => {
  const token = cookies.get(COOKIES_SESSION) || "";
  const id = url.searchParams.get("id") || "";

  let organizations: Organization[] = [];
  let roles: { id: string; name: string }[] = [];
  let job: Job | null = null;
  let error = false;
  let message = "";

  try {
    const [orgResponse, jobResponse, roleResponse] = await Promise.all([
      getOrganizations(token),
      getJobById(token, id),
      getRolesLookup(token),
    ]);

    if (orgResponse && !orgResponse.error) {
      organizations = orgResponse.data || [];
    }

    if (roleResponse && !roleResponse.error) {
      roles = roleResponse.data || [];
    }

    if (jobResponse && !jobResponse.error && jobResponse.data) {
      // Cast to unknown then Job because of potential type mismatch in existing library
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
    organizations,
    roles,
    job,
    error,
    message,
  };
};
