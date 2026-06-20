import { browser } from "$app/environment";
import { goto } from "$app/navigation";
import { COOKIES_REFRESH_TOKEN, COOKIES_SESSION } from "$lib/constants";
import { getCookie } from "$lib/hooks/get-cookie.svelte";

let isRefreshing = false;
let failedQueue: {
  resolve: (value: unknown) => void;
  reject: (reason?: unknown) => void;
}[] = [];

const processQueue = (error: unknown, token: string | null = null) => {
  failedQueue.forEach((prom) => {
    if (error) {
      prom.reject(error);
    } else {
      prom.resolve(token);
    }
  });

  failedQueue = [];
};

const api = async (
  url: string,
  options: RequestInit = {},
  customFetch: typeof fetch = fetch,
) => {
  const token = getCookie(COOKIES_SESSION);

  if (token) {
    options.headers = {
      ...options.headers,
      Authorization: `Bearer ${token}`,
    };
  }

  // Add flow to proactively refresh the token if it's missing
  const refreshToken = getCookie(COOKIES_REFRESH_TOKEN);
  if (!token && refreshToken && browser) {
    if (!isRefreshing) {
      isRefreshing = true;
      try {
        const refreshResponse = await customFetch("/api/security/refresh", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
        });

        const result = await refreshResponse.json();

        if (result && !result.error) {
          const newToken = result.data.token;
          document.cookie = `${COOKIES_SESSION}=${newToken}; path=/; max-age=360000`;
          document.cookie = `${COOKIES_REFRESH_TOKEN}=${result.data.refresh_token}; path=/; max-age=3600000`;
          processQueue(null, newToken);
          options.headers = {
            ...options.headers,
            Authorization: `Bearer ${newToken}`,
          };
        } else {
          throw new Error("Failed to refresh token");
        }
      } catch (error) {
        processQueue(error, null);
        document.cookie = `${COOKIES_SESSION}=; Path=/; Expires=Thu, 01 Jan 1970 00:00:01 GMT;`;
        document.cookie = `${COOKIES_REFRESH_TOKEN}=; Path=/; Expires=Thu, 01 Jan 1970 00:00:01 GMT;`;
        goto("/login");
        return Promise.reject(error);
      } finally {
        isRefreshing = false;
      }
    } else {
      await new Promise((resolve, reject) => {
        failedQueue.push({ resolve, reject });
      })
        .then((newToken) => {
          options.headers = {
            ...options.headers,
            Authorization: `Bearer ${newToken}`,
          };
        })
        .catch((err) => {
          return Promise.reject(err);
        });
    }
  }

  let response = await customFetch(url, options);

  if (response.status === 401) {
    if (browser) {
      if (!isRefreshing) {
        isRefreshing = true;
        try {
          const refreshResponse = await customFetch("/api/security/refresh", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
          });

          const result = await refreshResponse.json();

          if (result && !result.error) {
            const newToken = result.data.token;
            document.cookie = `${COOKIES_SESSION}=${newToken}; path=/; max-age=360000`;
            document.cookie = `${COOKIES_REFRESH_TOKEN}=${result.data.refresh_token}; path=/; max-age=3600000`;
            processQueue(null, newToken);
            options.headers = {
              ...options.headers,
              Authorization: `Bearer ${newToken}`,
            };
            response = await customFetch(url, options);
          } else {
            throw new Error("Failed to refresh token");
          }
        } catch (error) {
          processQueue(error, null);
          document.cookie = `${COOKIES_SESSION}=; Path=/; Expires=Thu, 01 Jan 1970 00:00:01 GMT;`;
          document.cookie = `${COOKIES_REFRESH_TOKEN}=; Path=/; Expires=Thu, 01 Jan 1970 00:00:01 GMT;`;
          goto("/login");
          return Promise.reject(error);
        } finally {
          isRefreshing = false;
        }
      } else {
        return new Promise((resolve, reject) => {
          failedQueue.push({ resolve, reject });
        })
          .then((token) => {
            options.headers = {
              ...options.headers,
              Authorization: `Bearer ${token}`,
            };
            return customFetch(url, options);
          })
          .catch((err) => {
            return Promise.reject(err);
          });
      }
    }
  }

  return response;
};

export default api;
