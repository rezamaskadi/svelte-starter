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
  import { editJob } from "../../../api/jobs/helpers";

  const { data } = $props();
  const organizations = $derived(data?.organizations || []);
  const roles = $derived(data?.roles || []);
  const job = $derived(data?.job);

  let loading = $state(false);

  // Form fields
  let code = $state("");
  let title = $state("");
  let description = $state("");
  let selectedOrgId = $state("");
  let selectedRoleIds = $state<string[]>([]);

  // Initialize form when job data is available
  $effect(() => {
    if (job) {
      code = job.code || "";
      title = job.title || "";
      description = job.description || "";
      selectedOrgId = job.organization?.id || "";
      selectedRoleIds = (job.roles || []).map((r: { id: string }) => r.id);
    }
  });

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
    if (!job?.id) return;

    loading = true;

    const org = organizations.find((o) => o.id === selectedOrgId);

    const payload: Partial<JobRequest> = {
      code,
      title,
      description,
      role_id: selectedRoleIds,
      organization_id: org?.id || "", // Should we send full org object or just ID? Following Create pattern.
    };

    try {
      await editJob(job.id, payload);
      toast.success("Job updated successfully");
      goto("/busines-entities/jobs");
    } catch (err) {
      toast.error(String(err));
    } finally {
      loading = false;
    }
  };
</script>

<div class="flex flex-col gap-4">
  {#if data.error}
    <div class="text-destructive border-destructive rounded-md border p-4">
      {data.message}
    </div>
  {:else if job}
    <Card>
      <CardHeader>
        <div class="flex items-center gap-2">
          <ArrowLeftIcon onclick={handleToBack} class="cursor-pointer" />
          <h2 class="text-lg font-semibold">Edit Job</h2>
        </div>
      </CardHeader>
      <CardContent class="grid gap-4">
        <form onsubmit={handleSubmit} class="grid gap-4">
          <div class="grid gap-2">
            <Label for="code">Code</Label>
            <Input
              id="code"
              bind:value={code}
              required
              placeholder="Job Code"
            />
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
              class="border-input bg-background ring-offset-background placeholder:text-muted-foreground focus-visible:ring-ring flex min-h-[80px] w-full rounded-md border px-3 py-2 text-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50"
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
              {loading ? "Updating..." : "Update"}
            </Button>
          </div>
        </form>
      </CardContent>
    </Card>
  {:else}
    <div>Loading...</div>
  {/if}
</div>
