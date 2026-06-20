import { COOKIES_SESSION } from "$lib/constants";
import { getRolesLookup } from "$lib/server/role/roles";

interface RoleLookup {
  id: string;
  name: string;
}

const DEFAULT_ROLE_DATA: RoleLookup[] = [];

// Server load for Roles page: fetch roles and return to the client
export const load = async ({ cookies }) => {
  try {
    const session = cookies.get(COOKIES_SESSION) || "";
    const response = await getRolesLookup(session);

    return {
      rolesLookup: response?.data ?? DEFAULT_ROLE_DATA,
      error: response?.error ?? false,
      message: response?.message ?? null,
    };
  } catch (error) {
    return {
      rolesLookup: DEFAULT_ROLE_DATA,
      error: true,
      message: `Failed to load roles: ${String(error)}`,
    };
  }
};
