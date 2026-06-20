<script lang="ts">
  import { goto } from "$app/navigation";
  import { Button } from "$lib/components/ui/button";
  import { Card, CardContent, CardHeader } from "$lib/components/ui/card";
  import { Input } from "$lib/components/ui/input";
  import { Label } from "$lib/components/ui/label";
  import * as Select from "$lib/components/ui/select";
  import type { OrganizationCreateRequest } from "$lib/models/organization/types";
  import ArrowLeftIcon from "@lucide/svelte/icons/arrow-left";
  import { toast } from "svelte-sonner";
  import { editOrganization } from "../../../api/organizations/helper";

  const { data } = $props();
  const organization = $derived(data?.organization);
  const organizations = $derived(data?.organizations || []);
  const locations = $derived(data?.locations || []);

  let loading = $state(false);

  // Form fields
  let code = $state("");
  let name = $state("");
  let description = $state("");
  let selectedParentId = $state("");
  let selectedLocationId = $state("");

  // Initialize form when organization data is available
  $effect(() => {
    if (organization) {
      code = organization.code || "";
      name = organization.name || "";
      description = organization.description || "";
      selectedParentId = organization.parent_id || "";
      selectedLocationId = organization.location?.id || "";
    }
  });

  const parentTriggerContent = $derived(
    selectedParentId
      ? organizations.find((f) => f.id === selectedParentId)?.name ||
          "Select parent organization"
      : "Select parent organization"
  );

  const locationTriggerContent = $derived(
    selectedLocationId
      ? locations.find((f) => f.id === selectedLocationId)?.name ||
          "Select location"
      : "Select location"
  );

  const handleToBack = () => {
    goto("/busines-entities/organizations");
  };

  const handleSubmit = async (e: Event) => {
    e.preventDefault();
    if (!organization?.id) return;

    loading = true;

    const payload: Partial<OrganizationCreateRequest> = {
      code,
      name,
      description,
      parent_id: selectedParentId || undefined,
      location_id: selectedLocationId,
    };

    try {
      await editOrganization(organization.id, payload);
      toast.success("Organization updated successfully");
      goto("/busines-entities/organizations");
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
          <h2 class="text-lg font-semibold">Edit Organization</h2>
        </div>
      </CardHeader>
    <CardContent class="grid gap-4">
        <div class="grid gap-2">
          <Label for="code">Code</Label>
          <Input
            id="code"
            bind:value={code}
            required
            placeholder="Organization Code"
          />
        </div>
        <div class="grid gap-2">
          <Label for="name">Name</Label>
          <Input
            id="name"
            bind:value={name}
            required
            placeholder="Organization Name"
          />
        </div>
        <div class="grid gap-2">
          <Label for="description">Description</Label>
          <textarea
            id="description"
            class="flex min-h-[80px] w-full rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50"
            bind:value={description}
            placeholder="Description"
          ></textarea>
        </div>

        {#if selectedParentId}
          <div class="grid gap-2">
            <Label>Parent Organization</Label>
            <Select.Root type="single" bind:value={selectedParentId}>
              <Select.Trigger class="w-full">
                {parentTriggerContent}
              </Select.Trigger>
              <Select.Content>
                {#each organizations as org}
                  <Select.Item value={org.id ?? ""} label={org.name ?? ""}
                    >{org.name}</Select.Item
                  >
                {/each}
              </Select.Content>
            </Select.Root>
          </div>
        {/if}

        <div class="grid gap-2">
          <Label>Location</Label>
          <Select.Root type="single" bind:value={selectedLocationId}>
            <Select.Trigger class="w-full">
              {locationTriggerContent}
            </Select.Trigger>
            <Select.Content>
              {#each locations as loc}
                <Select.Item value={loc.id ?? ""} label={loc.name ?? ""}
                  >{loc.name}</Select.Item
                >
              {/each}
            </Select.Content>
          </Select.Root>
        </div>

        <div class="flex justify-end gap-2">
          <Button variant="outline" href="/busines-entities/organizations">Cancel</Button>
          <Button type="submit" disabled={loading || !selectedLocationId}>
            {loading ? "Creating..." : "Edit Organization"}
          </Button>
        </div>
    </CardContent>
  </Card>
  </form>
</div>
