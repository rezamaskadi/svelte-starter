import { serverFetch } from "$lib/server/global/api-fetch";
export interface UserProfileResponse {
  data?: {
    id: string;
    is_active: boolean;
    actions: string[];
    name: string;
    username: string;
    email: string;
    image_id: string;
    enabled: boolean;
    account_non_locked: boolean;
    account_non_expired: boolean;
  };
  error: boolean;
  message?: string;
}

// after login proses get profile and info and get access menu
export const getProfile = async (
  session?: string,
): Promise<UserProfileResponse | undefined> => {
  try {
    const response = await serverFetch(`/users/profile`, {
      method: "GET",
      session,
    });

    if (!response.ok) {
      const ct = response.headers.get("content-type") ?? "";
      const msg = ct.includes("application/json")
        ? (await response.json())?.message
        : await response.text();
      return { error: true, message: msg || "get profile failed" };
    }

    const data = await response.json();
    return { data, error: false, message: "success" };
  } catch (error) {
    return {
      error: true,
      message: `An error occurred during get profile: ${String(error)}`,
    };
  }
};
