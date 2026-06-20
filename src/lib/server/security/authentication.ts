import { serverFetch } from "$lib/server/global/api-fetch";
interface LoginCredentials {
  email: string;
  password: string;
}

interface RefreshTokenAuth {
  refreshToken: string;
}

interface LoginResponse {
  data?: {
    token: string;
    refresh_token: string;
  };
  error: boolean;
  message?: string;
}

// after login proses get profile and info and get access menu
export const getAuthenticate = async ({
  email,
  password,
}: LoginCredentials): Promise<LoginResponse | undefined> => {
  try {
    const body = {
      username: email,
      password: password,
    };

    const response = await serverFetch("/authenticate", {
      method: "POST",
      body,
    });

    if (!response.ok) {
      const ct = response.headers.get("content-type") ?? "";
      const msg = ct.includes("application/json")
        ? (await response.json())?.message
        : await response.text();
      return { error: true, message: msg || "Login failed" };
    }

    const data = await response.json();

    return { data, error: false };
  } catch (error) {
    return { error: true, message: String(error) };
  }
};

export const refreshTokenAuthenticate = async ({
  refreshToken,
}: RefreshTokenAuth): Promise<LoginResponse | undefined> => {
  try {
    const response = await serverFetch("/authenticate/refresh", {
      method: "POST",
      session: refreshToken,
      body: {},
    });

    if (!response.ok) {
      const ct = response.headers.get("content-type") ?? "";
      const msg = ct.includes("application/json")
        ? (await response.json())?.message
        : await response.text();
      return { error: true, message: msg || "Login failed" };
    }

    const data = await response.json();

    return { data, error: false };
  } catch (error) {
    return { error: true, message: String(error) };
  }
};
