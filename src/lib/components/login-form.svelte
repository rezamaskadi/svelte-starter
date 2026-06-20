<script lang="ts">
  import AmelioreLogo from "$lib/assets/logo-amel.png";
  import { Button } from "$lib/components/ui/button";
  import { Input } from "$lib/components/ui/input";
  import { Label } from "$lib/components/ui/label";
  import { COMPANY_BRAND, COMPANY_MOTTO, COMPANY_NAME } from "$lib/constants";

  export let onSubmitLogin: ({
    email,
    password,
  }: {
    email: string;
    password: string;
  }) => void;

  let email = "";
  let password = "";
  let isLoading = false;

  const handleSubmit = async (e: Event) => {
    e.preventDefault();
    if (!email || !password) return;

    isLoading = true;
    try {
      await onSubmitLogin({ email, password });
    } finally {
      isLoading = false;
    }
  };
</script>

<div class="w-full">
  <div class="mb-6 text-center">
    <div class="flex items-center justify-center">
      <img src={AmelioreLogo} alt={COMPANY_NAME} class="h-16 w-16" />
    </div>
    <div class="mt-4 text-2xl font-semibold tracking-tight">{COMPANY_NAME}</div>
    <div class="mt-1 text-sm text-muted-foreground">Sign in to continue</div>
  </div>

  <form on:submit|preventDefault={handleSubmit} class="space-y-4">
    <div class="space-y-2">
      <Label for="email">Email</Label>
      <Input id="email" placeholder="you@company.com" bind:value={email} required />
    </div>
    <div class="space-y-2">
      <Label for="password">Password</Label>
      <Input
        id="password"
        type="password"
        placeholder="Enter your password"
        bind:value={password}
        required
      />
    </div>
    <Button type="submit" disabled={isLoading} class="w-full">
      {isLoading ? "Signing In…" : "Sign In"}
    </Button>
  </form>

  <div class="mt-8 text-center">
    <p class="text-sm text-muted-foreground">{COMPANY_BRAND}</p>
    <p class="mt-2 text-xs text-muted-foreground">{COMPANY_MOTTO}</p>
  </div>
</div>
