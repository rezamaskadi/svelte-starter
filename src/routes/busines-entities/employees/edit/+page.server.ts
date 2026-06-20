import { COOKIES_SESSION } from "$lib/constants";
import type { AdministrativeArea } from "$lib/models/administrative-area/types";
import type { Employee as EmployeePage } from "$lib/models/employee/types";
import type { Job } from "$lib/models/job/types";
import type { Location } from "$lib/models/location/types";
import type { Organization } from "$lib/models/organization/types";
import {
  getAdministrativeAreaParents,
  getAdministrativeAreas,
} from "$lib/server/administrative-area/administrative-area";
import { getEmployeeById, getEmployees } from "$lib/server/employee/employees";
import { getJobs } from "$lib/server/job/jobs";
import { getLocations } from "$lib/server/location/locations";
import { getOrganizations } from "$lib/server/organization/organizations";
import { getUsersById } from "$lib/server/user/users";

type EmployeeItem = EmployeePage["contents"][number];

const DEFAULT_EMPLOYEE = {} as EmployeeItem;

export const load = async ({ url, cookies }) => {
  const id = url.searchParams.get("id") || "";
  const type = url.searchParams.get("type") || "";
  const session = cookies.get(COOKIES_SESSION) || "";

  try {
    const [empResp, jobsResp, orgsResp, locsResp, empsResp, areasResp] =
      await Promise.all([
        type === "user"
          ? getUsersById(id, session)
          : getEmployeeById(id, session),
        getJobs(session),
        getOrganizations(session, "", ""),
        getLocations(session),
        getEmployees(0, "", session),
        getAdministrativeAreas(session),
      ]);

    const raw = empResp?.data as unknown;
    const maybeObj =
      raw && typeof raw === "object" ? (raw as Record<string, unknown>) : null;
    const employee =
      (maybeObj && "contents" in maybeObj
        ? (maybeObj.contents as EmployeeItem)
        : (raw as EmployeeItem)) || DEFAULT_EMPLOYEE;

    // Fetch administrative area parents if needed
    let mainAddressParents: AdministrativeArea[] = [];
    let domicileAddressParents: AdministrativeArea[] = [];

    const mainAreaId = employee?.address?.area?.id;
    const domicileAreaId = employee?.domicile?.area?.id;

    const parentFetches = [];
    if (mainAreaId) {
      parentFetches.push(getAdministrativeAreaParents(session, mainAreaId));
    } else {
      parentFetches.push(Promise.resolve({ data: [], error: false }));
    }

    if (domicileAreaId) {
      parentFetches.push(getAdministrativeAreaParents(session, domicileAreaId));
    } else {
      parentFetches.push(Promise.resolve({ data: [], error: false }));
    }

    const [mainParentsResp, domParentsResp] = await Promise.all(parentFetches);

    if (mainParentsResp && !mainParentsResp.error) {
      mainAddressParents = mainParentsResp.data ?? [];
    }

    if (domParentsResp && !domParentsResp.error) {
      domicileAddressParents = domParentsResp.data ?? [];
    }

    return {
      employee,
      jobsLookup: (jobsResp?.data ?? []) as Job[],
      organizationsLookup: (orgsResp?.data ?? []) as Organization[],
      locationsLookup: (locsResp?.data ?? []) as Location[],
      managersLookup: (empsResp?.data?.contents ?? []) as EmployeeItem[],
      administrativeAreas: (areasResp?.data ?? []) as AdministrativeArea[],
      mainAddressParents,
      domicileAddressParents,
      error:
        (empResp?.error ||
          jobsResp?.error ||
          orgsResp?.error ||
          locsResp?.error ||
          empsResp?.error ||
          areasResp?.error) ??
        false,
      message:
        empResp?.message ??
        jobsResp?.message ??
        orgsResp?.message ??
        locsResp?.message ??
        empsResp?.message ??
        areasResp?.message ??
        null,
    };
  } catch (error) {
    return {
      employee: DEFAULT_EMPLOYEE,
      jobsLookup: [],
      organizationsLookup: [],
      locationsLookup: [],
      managersLookup: [],
      administrativeAreas: [],
      mainAddressParents: [],
      domicileAddressParents: [],
      error: true,
      message: `Failed to load employee for edit: ${String(error)}`,
    };
  }
};
