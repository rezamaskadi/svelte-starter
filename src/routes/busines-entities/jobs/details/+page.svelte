<script lang="ts">
  import { goto } from "$app/navigation";
  import { Card, CardContent, CardHeader } from "$lib/components/ui/card";
  import { Label } from "$lib/components/ui/label";
  import ArrowLeftIcon from "@lucide/svelte/icons/arrow-left";

  const { data } = $props();
  const job = $derived(data?.job);

  const handleToBack = () => {
    goto("/busines-entities/jobs");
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
          <h2 class="text-lg font-semibold">Job Information</h2>
        </div>
      </CardHeader>
      <CardContent class="grid gap-4">
        <div class="grid gap-2">
          <Label>Code</Label>
          <div class="bg-muted/50 rounded-md border p-2">{job.code || "—"}</div>
        </div>
        <div class="grid gap-2">
          <Label>Title</Label>
          <div class="bg-muted/50 rounded-md border p-2">
            {job.title || "—"}
          </div>
        </div>
        <div class="grid gap-2">
          <Label>Description</Label>
          <div class="bg-muted/50 min-h-[60px] rounded-md border p-2">
            {job.description || "—"}
          </div>
        </div>
        <div class="grid gap-2">
          <Label>Organization</Label>
          <div class="bg-muted/50 rounded-md border p-2">
            {job.organization?.name || "—"}
          </div>
        </div>
      </CardContent>
    </Card>
  {:else}
    <div>Loading...</div>
  {/if}
</div>
