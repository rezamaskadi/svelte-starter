import { browser } from "$app/environment";
import { page } from "$app/state";
import { COOKIES_REFRESH_TOKEN, COOKIES_SESSION } from "$lib/constants";
import { getCookie } from "$lib/hooks/get-cookie.svelte";
import { isTokenExpired } from "$lib/utils/jwt";
import { getContext, onMount, setContext } from "svelte";
import type { Writable } from "svelte/store";
import { writable } from "svelte/store";
import { refresh } from "../../routes/api/security/refresh/helpers";

interface AuthContextData {
  token: string | null;
  refresh_token: string | null;
}

// Define a key to ensure uniqueness
const authKey = Symbol("auth");

// Define the type for the context
interface AuthContext {
  isLoggedIn: Writable<boolean>;
  setTokenCookie: (params: AuthContextData) => Promise<boolean>;
  setExpireTokenCookie: () => void;
  refreshTokenAuth: () => Promise<boolean>;
  deleteSession: (name: string) => void;
}

export function setAuthContext() {
  const isLoggedIn = writable(Boolean(getCookie(COOKIES_SESSION)));
  const isLoggedInPage = page.url.pathname === "/login";
  // Function to delete a cookie by name
  function deleteCookie(name: string) {
    if (browser) {
      const pastDate = new Date(0).toUTCString();
      document.cookie = `${name}=; Path=/; Expires=${pastDate}; Max-Age=0; SameSite=Lax`;
      if (name === COOKIES_SESSION) {
        isLoggedIn.set(false);
      }
    }
  }

  // Function to update token and profile
  const setTokenCookie = async (params: AuthContextData) => {
    if (!browser || !params.token || !params.refresh_token) return false;

    try {
      document.cookie = `${COOKIES_SESSION}=${params.token}; path=/; max-age=360000`;
      document.cookie = `${COOKIES_REFRESH_TOKEN}=${params.refresh_token}; path=/; max-age=3600000`;
      isLoggedIn.set(true);
      return true;
    } catch (error) {
      console.error("Failed to update token and profile:", error);
      deleteCookie(COOKIES_SESSION);
      return false;
    }
  };

  const refreshTokenAuth = async () => {
    try {
      const response = await refresh();

      if (!response || response.error) {
        deleteCookie(COOKIES_SESSION);
        return false;
      }

      const data = response.data;
      return await setTokenCookie({
        token: data.token,
        refresh_token: data.refresh_token,
      });
    } catch (error) {
      console.error("Failed to refresh token:", error);
      deleteCookie(COOKIES_SESSION);
      return false;
    }
  };

  const setExpireTokenCookie = async () => {
    deleteCookie(COOKIES_SESSION);
    if (browser) {
      window.location.href = "/login";
    }
  };

  // Check session and redirect if needed
  onMount(async () => {
    if (browser) {
      const sessionCookie = getCookie(COOKIES_SESSION);
      const refreshTokenCookie = getCookie(COOKIES_REFRESH_TOKEN);
      const currentPath = window.location.pathname;

      if (isLoggedInPage) return;

      if (!refreshTokenCookie && !sessionCookie) {
        window.location.href = "/login";
        return;
      }

      if (!sessionCookie && refreshTokenCookie) {
        const success = await refreshTokenAuth();
        if (!success) {
          window.location.href = "/login";
        }
      } else if (sessionCookie) {
        // Check if token is expired
        if (isTokenExpired(sessionCookie)) {
          if (refreshTokenCookie) {
            const success = await refreshTokenAuth();
            if (!success) {
              window.location.href = "/login";
            }
          } else {
            // Expired and no refresh token
            window.location.href = "/login";
          }
        } else {
          // Use setTokenCookie to handle both initial load and token refresh
          const success = await setTokenCookie({
            token: sessionCookie,
            refresh_token: refreshTokenCookie,
          });

          if (!success && currentPath !== "/login") {
            window.location.href = "/login";
          }
        }
      }
    }
  });

  setContext(authKey, {
    isLoggedIn,
    setTokenCookie,
    setExpireTokenCookie,
    refreshTokenAuth,
    deleteSession: deleteCookie,
  });
}

export function getAuthContext() {
  return getContext(authKey) as AuthContext;
}
