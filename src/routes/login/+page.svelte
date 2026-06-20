<script lang="ts">
  import LoginForm from "$lib/components/login-form.svelte";
  import { getAuthContext } from "$lib/context/auth";
  import { sha256 } from "js-sha256";
  import { toast } from "svelte-sonner";
  import { login } from "../api/security/helpers";

  // Capture auth context during component initialization
  const authCtx = getAuthContext();

  export const onSubmitLogin = async ({
    email,
    password,
  }: {
    email: string;
    password: string;
  }) => {
    if (!email || !password) {
      return;
    }

    const { setTokenCookie } = authCtx;

    const hashedPassword = sha256(password);

    try {
      const response = await login({ email, password: hashedPassword });

      if (!response.data?.token) {
        toast.error("Failed to login");
        return;
      }

      // Set token and fetch profile
      const success = await setTokenCookie({
        token: response.data?.token,
        refresh_token: response.data?.refresh_token,
      });
      if (success) {
        // Only redirect if token was set and profile was fetched successfully
        window.location.href = "/dashboard";
        toast.success("Login successful");
      } else {
        toast.error("Failed to login");
      }
    } catch (error) {
      // Handle login error (you might want to show an error message to the user)
      toast.error(String(error));
    }
  };
</script>

<div
  class="relative flex min-h-[100dvh] w-full items-center justify-center overflow-hidden bg-gradient-to-br from-slate-950 via-slate-900 to-slate-800 px-4 py-10"
>
  <div class="absolute inset-0">
    <div
      class="absolute -left-32 -top-32 h-[420px] w-[420px] rounded-full bg-indigo-500/25 blur-3xl"
    ></div>
    <div
      class="absolute -right-40 top-24 h-[520px] w-[520px] rounded-full bg-cyan-400/20 blur-3xl"
    ></div>
    <div
      class="absolute bottom-[-140px] left-1/2 h-[480px] w-[480px] -translate-x-1/2 rounded-full bg-fuchsia-500/15 blur-3xl"
    ></div>
  </div>

  <div class="relative z-10 w-full max-w-md">
    <div class="rounded-2xl border bg-background/80 p-6 shadow-xl backdrop-blur md:p-8">
      <LoginForm {onSubmitLogin} />
    </div>
    <div class="mt-6 text-center text-xs text-muted-foreground">
      <span class="inline-flex items-center gap-2">
        <span class="h-1.5 w-1.5 rounded-full bg-emerald-400/70"></span>
        Secure sign-in
      </span>
    </div>
  </div>
</div>
