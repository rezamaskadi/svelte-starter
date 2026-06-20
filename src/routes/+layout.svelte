<script lang="ts" module>
  // Ambient declaration for Vite-defined version constant
  declare const __APP_VERSION__: string;
</script>

<script lang="ts">
  import { browser } from "$app/environment";
  import { beforeNavigate } from "$app/navigation";
  import { page } from "$app/state";
  import amelioreLogo from "$lib/assets/logo-amel.png";
  import AppSideBar from "$lib/components/app-sidebar.svelte";
  import AppSiteHeader from "$lib/components/app-siteheader.svelte";
  import * as Empty from "$lib/components/ui/empty";
  import * as Sidebar from "$lib/components/ui/sidebar";
  import { Toaster } from "$lib/components/ui/sonner";
  import { COMPANY_NAME, COOKIES_SESSION } from "$lib/constants";
  import { getAuthContext, setAuthContext } from "$lib/context/auth";
  import { getCookie } from "$lib/hooks/get-cookie.svelte";
  import { isTokenExpired } from "$lib/utils/jwt";
  import { ModeWatcher } from "mode-watcher";
  import { toast } from "svelte-sonner";
  import "../app.css";

  const { children, data } = $props();

  const getMessageFromUnknownError = (err: unknown): string | null => {
    if (!err || typeof err !== "object") return null;
    if (!("message" in err)) return null;
    const message = (err as { message?: unknown }).message;
    return message === undefined || message === null ? null : String(message);
  };

  const getErrorFlagAndMessageFromData = (
    v: unknown
  ): { error: boolean; message: string } | null => {
    if (!v || typeof v !== "object") return null;
    if (!("error" in v) || !("message" in v)) return null;
    const error = Boolean((v as { error?: unknown }).error);
    const message = (v as { message?: unknown }).message;
    if (!error) return null;
    if (message === undefined || message === null) return null;
    return { error, message: String(message) };
  };

  // async function withRetry<T>(
  //   fn: () => Promise<T>,
  //   retries = 3,
  //   delay = 1000
  // ): Promise<T> {
  //   try {
  //     return await fn();
  //   } catch (err) {
  //     if (retries > 0) {
  //       await new Promise((resolve) => setTimeout(resolve, delay));
  //       return withRetry(fn, retries - 1, delay * 2);
  //     }
  //     throw err;
  //   }
  // }

  // Version exposure for DevTools: window.version
  // Value comes from Vite define (__APP_VERSION__) in vite.config.ts
  if (browser) {
    const w = window as Window & { version?: string };
    w.version =
      typeof __APP_VERSION__ !== "undefined" ? __APP_VERSION__ : "dev";
  }

  let pathName = page.url.pathname;
  let isLoginPage: boolean = pathName === "/login";
  let isLoggedInLayout: boolean = $state(Boolean(getCookie(COOKIES_SESSION)));

  // Initialise auth context during component init
  setAuthContext();
  const { refreshTokenAuth, deleteSession } = getAuthContext();

  // Global error toast for server load errors
  let lastToastKey: string | null = null;

  
  beforeNavigate(async ({ to, cancel }) => {
    if (to?.url.pathname === "/login") return;

    const token = getCookie(COOKIES_SESSION);
    if (token && isTokenExpired(token)) {
      cancel();

      const success = await refreshTokenAuth();
      if (success && to) {
        window.location.href = to.url.pathname;
      } else {
        window.location.href = "/login";
      }
    }
  });

  $effect(() => {
    if (!browser || isLoginPage) return;
    const p = page;
    // Handle thrown errors (e.g., error pages)
    if (p.error) {
      const message =
        getMessageFromUnknownError(p.error) || "An unexpected error occurred";

      // Check if error message indicates authentication failure
      // Common patterns: "401", "Unauthorized", "Token expired", etc.
      // Adjust this logic based on how your backend returns auth errors
      const isAuthError =
        message.includes("401") ||
        message.toLowerCase().includes("unauthorized") ||
        message.toLowerCase().includes("token") ||
        p.status === 401;

      if (isAuthError) {
        refreshTokenAuth().then((success) => {
          if (success) {
            // Optionally reload the page to retry the failed data load
            window.location.href = page.url.pathname;
          } else {
            deleteSession(COOKIES_SESSION);
            window.location.href = "/login";
          }
        });
        return;
      }

      const key = `err:${p.route?.id}|${message}`;
      if (lastToastKey !== key) {
        lastToastKey = key;

        console.error("Layout error:", message);
        toast.error(message);
      }
      return;
    }

    // Handle non-throwing load errors returned from +page.server
    const errData = getErrorFlagAndMessageFromData(p.data as unknown);
    if (errData) {
      const message = errData.message;

      // Check if error message indicates authentication failure
      const isAuthError =
        message.includes("401") ||
        message.toLowerCase().includes("unauthorized") ||
        message.toLowerCase().includes("token");

      if (isAuthError) {
        refreshTokenAuth().then((success) => {
          if (success) {
            // Optionally reload the page to retry the failed data load
            window.location.href = page.url.pathname;
          } else {
            deleteSession(COOKIES_SESSION);
            window.location.href = "/login";
          }
        });
        return;
      }

      const key = `data:${p.route?.id}|${message}`;
      if (lastToastKey !== key) {
        lastToastKey = key;

        console.error("Layout data error: 2", message);
        toast.error(message);
      }
    }
  });
</script>

<svelte:head>
  <title>Ameliore - {COMPANY_NAME}</title>
  <link rel="icon" type="image/png" href={amelioreLogo} />
</svelte:head>

<Toaster position="top-center" richColors />

{#if isLoginPage && !isLoggedInLayout}
  {@render children?.()}
{:else if isLoggedInLayout}
  {#if data.userMenus && data.profile}
    <Sidebar.Provider>
      <ModeWatcher />
      <AppSideBar
        variant="inset"
        userMenus={data?.userMenus ?? []}
        profile={data?.profile}
      />
      <Sidebar.Inset class="h-[98dvh] overflow-hidden">
        <div class="flex h-dvh flex-col">
          <AppSiteHeader
            profile={data?.profile}
            userMenus={data?.userMenus ?? []}
          />
          <main class="flex-1 overflow-y-auto">
            <div class="flex flex-1 flex-col">
              <div class="@container/main flex flex-1 flex-col gap-2">
                <div
                  class="flex flex-col gap-4 px-[16px] py-2 md:gap-6 md:py-6"
                >
                  {@render children?.()}
                </div>
              </div>
            </div>
          </main>
        </div>
      </Sidebar.Inset>
    </Sidebar.Provider>
  {:else}
    <Empty.Root>
      <Empty.Header>
        <Empty.Title>500 - We are under maintenance</Empty.Title>
        <Empty.Description
          >Ooops, Sorry we are under maintenance.</Empty.Description
        >
        <Empty.Description>Please try again later.</Empty.Description>
      </Empty.Header>
      <Empty.Content>
        <Empty.Description>
          Need help? <a href="#/">Contact support</a>
        </Empty.Description>
      </Empty.Content>
    </Empty.Root>
  {/if}
{/if}
