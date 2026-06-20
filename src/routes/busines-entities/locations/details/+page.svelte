<script lang="ts">
  import { goto } from "$app/navigation";
  import { Card, CardContent, CardHeader } from "$lib/components/ui/card";
  import { Label } from "$lib/components/ui/label";
  import type { AdministrativeArea } from "$lib/models/administrative-area/types.js";
  import ArrowLeftIcon from "@lucide/svelte/icons/arrow-left";

  const { data } = $props();
  const location = $derived(data?.location);
  const administrativeAreaParents = $derived(data?.administrativeAreaParents);

  const formatAddress = (address?: {
    address_line: string;
    address_type: string;
    area?: {
      name: string;
      code: string;
      area_type: string;
      postal_code: string;
    };
    postal_code: string;
    country: string;
    latitude: number;
    longitude: number;
    notes: string;
  }, administrativeAreaParents?: AdministrativeArea[]) => {
    if (!address) return "—";
    const lines = [
      address.address_line,
      ...(administrativeAreaParents || [])
        .sort((a, b) => b.level - a.level)
        .map((area) => area.name),
      [address.country, address.postal_code].filter(Boolean).join(" "),
    ].filter(Boolean);
    return lines.join(", ");
  };

  const handleToBack = () => {
    goto("/busines-entities/locations");
  };
</script>

<div class="flex flex-col gap-4">
  {#if data.error}
    <div class="text-destructive border-destructive rounded-md border p-4">
      {data.message}
    </div>
  {:else if location}
    <Card>
      <CardHeader>
        <div class="flex items-center gap-2">
          <ArrowLeftIcon onclick={handleToBack} class="cursor-pointer" />
          <h2 class="text-lg font-semibold">Location Information</h2>
        </div>
      </CardHeader>
      <CardContent class="grid gap-4">
        <div class="grid gap-2">
          <Label>Code</Label>
          <div class="bg-muted/50 rounded-md border p-2">
            {location.code || "—"}
          </div>
        </div>
        <div class="grid gap-2">
          <Label>Name</Label>
          <div class="bg-muted/50 rounded-md border p-2">
            {location.name || "—"}
          </div>
        </div>
        <div class="grid gap-2">
          <Label>Address</Label>
          <div class="bg-muted/50 min-h-[60px] rounded-md border p-2">
            {formatAddress(location.address, administrativeAreaParents)}
          </div>
        </div>
        <div class="grid gap-2">
          <Label>Postal Code</Label>
          <div class="bg-muted/50 rounded-md border p-2">
            {location.address?.postal_code || "—"}
          </div>
        </div>
      </CardContent>
    </Card>
  {:else}
    <div>Loading...</div>
  {/if}
</div>
