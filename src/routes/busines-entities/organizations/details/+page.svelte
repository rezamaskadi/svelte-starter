<script lang="ts">
  import { goto } from "$app/navigation";
  import { Card, CardContent, CardHeader } from "$lib/components/ui/card";
  import { Label } from "$lib/components/ui/label";
  import ArrowLeftIcon from "@lucide/svelte/icons/arrow-left";

  const { data } = $props();
  const organization = $derived(data?.organization);

  const handleToBack = () => {
    goto("/busines-entities/organizations");
  };
</script>

<div class="flex flex-col gap-4">
  {#if data.error}
    <div class="text-destructive border-destructive rounded-md border p-4">
      {data.message}
    </div>
  {:else if organization}
    <Card>
      <CardHeader>
        <div class="flex items-center gap-2">
          <ArrowLeftIcon onclick={handleToBack} class="cursor-pointer" />
          <h2 class="text-lg font-semibold">Organization Information</h2>
        </div>
      </CardHeader>
      <CardContent class="grid gap-4">
        <div class="grid gap-2">
          <Label>Code</Label>
          <div class="bg-muted/50 rounded-md border p-2">
            {organization.code || "—"}
          </div>
        </div>
        <div class="grid gap-2">
          <Label>Name</Label>
          <div class="bg-muted/50 rounded-md border p-2">
            {organization.name || "—"}
          </div>
        </div>
        <div class="grid gap-2">
          <Label>Description</Label>
          <div class="bg-muted/50 min-h-[60px] rounded-md border p-2">
            {organization.description || "—"}
          </div>
        </div>
        <div class="grid gap-2">
          <Label>Parent Organization</Label>
          <div class="bg-muted/50 rounded-md border p-2">
            {organization.parent_id || "—"}
          </div>
        </div>
        <div class="grid gap-2">
          <Label>Location</Label>
          <div class="bg-muted/50 rounded-md border p-2">
            {organization.location?.address?.address_line || "—"}
          </div>
        </div>
      </CardContent>
    </Card>
  {:else}
    <div>Loading...</div>
  {/if}
</div>
