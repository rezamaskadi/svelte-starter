<script lang="ts">
  import { goto } from "$app/navigation";
  import { Button } from "$lib/components/ui/button";
  import { Card, CardContent, CardHeader } from "$lib/components/ui/card";
  import { Input } from "$lib/components/ui/input";
  import { Label } from "$lib/components/ui/label";
  import * as Select from "$lib/components/ui/select";
  import type { JobRequest } from "$lib/models/job/types";
  import { getStringMultiSelect } from "$lib/utils";
  import ArrowLeftIcon from "@lucide/svelte/icons/arrow-left";
  import { toast } from "svelte-sonner";
  import { createJob } from "../../../api/jobs/helpers";

  const { data } = $props();
  const organizations = $derived(data?.organizations || []);
  const roles = $derived(data?.roles || []);

  let loading = $state(false);

  // Form fields
  let code = $state("");
  let title = $state("");
  let description = $state("");
  let selectedOrgId = $state("");
  let selectedRoleIds = $state<string[]>([]);

  const triggerContent = $derived(
    selectedOrgId
      ? organizations.find((f) => f.id === selectedOrgId)?.name ||
          "Select organization"
      : "Select organization"
  );

  const roleTriggerContent = $derived(
    selectedRoleIds.length > 0
      ? getStringMultiSelect(
          roles
            .filter((r) => selectedRoleIds.includes(r.id))
            .map((r) => r.name)
        )
      : "Select roles"
  );

  const handleToBack = () => {
    goto("/busines-entities/jobs");
  };

  const handleSubmit = async (e: Event) => {
    e.preventDefault();
    loading = true;

    const org = organizations.find((o) => o.id === selectedOrgId);

    const payload: JobRequest = {
      is_active: true,
      code,
      title,
      description,
      role_id: selectedRoleIds,
      organization_id: org?.id || "", // Assume org is selected if we validate or default
    };

    try {
      await createJob(payload);
      toast.success("Job created successfully");
      goto("/busines-entities/jobs");
    } catch (err) {
      toast.error(String(err));
    } finally {
      loading = false;
    }
  };
</script>

<div class="flex flex-col gap-4">
  <form onsubmit={handleSubmit} class="grid gap-4">
    <Card>
      <CardHeader>
        <div class="flex items-center gap-2">
          <ArrowLeftIcon onclick={handleToBack} class="cursor-pointer" />
          <h2 class="text-lg font-semibold">Create Job</h2>
        </div>
      </CardHeader>
      <CardContent class="grid gap-4">
          <div class="grid gap-2">
            <Label for="code">Code</Label>
            <Input id="code" bind:value={code} required placeholder="Job Code" />
          </div>
          <div class="grid gap-2">
            <Label for="title">Title</Label>
            <Input
              id="title"
              bind:value={title}
              required
              placeholder="Job Title"
            />
          </div>
          <div class="grid gap-2">
            <Label for="description">Description</Label>
            <textarea
              id="description"
              class="flex min-h-[80px] w-full rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50"
              bind:value={description}
              placeholder="Job Description"
            ></textarea>
          </div>
          <div class="grid gap-2">
            <Label>Organization</Label>
            <Select.Root type="single" bind:value={selectedOrgId}>
              <Select.Trigger class="w-full">
                {triggerContent}
              </Select.Trigger>
              <Select.Content>
                {#each organizations as org}
                  <Select.Item value={org.id ?? ""} label={org.name ?? ""}>
                    {org.name}
                  </Select.Item>
                {/each}
              </Select.Content>
            </Select.Root>
          </div>
          <div class="grid gap-2">
            <Label>Roles</Label>
            <Select.Root type="multiple" bind:value={selectedRoleIds}>
              <Select.Trigger class="w-full">
                {roleTriggerContent}
              </Select.Trigger>
              <Select.Content>
                {#each roles as role}
                  <Select.Item value={role.id} label={role.name}>
                    {role.name}
                  </Select.Item>
                {/each}
              </Select.Content>
            </Select.Root>
          </div>

          <div class="flex justify-end gap-2">
            <Button variant="outline" type="button" onclick={handleToBack}
              >Cancel</Button
            >
            <Button type="submit" disabled={loading}>
              {loading ? "Creating..." : "Create"}
            </Button>
          </div>
      </CardContent>
    </Card>
  </form>
</div>
