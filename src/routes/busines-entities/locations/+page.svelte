<script lang="ts">
  import { afterNavigate, goto } from "$app/navigation";
  import { page } from "$app/state";
  import ActionsTable from "$lib/components/actions-table.svelte";
  import Button from "$lib/components/ui/button/button.svelte";
  import Card from "$lib/components/ui/card/card.svelte";
  import { Input } from "$lib/components/ui/input";
  import * as Table from "$lib/components/ui/table";
  import PlusIcon from "@lucide/svelte/icons/plus";
  import SearchIcon from "@lucide/svelte/icons/search";
  import { toast } from "svelte-sonner";
  import { deleteLocation } from "../../api/locations/helpers";

  const { data } = $props();

  const dataLocations = $derived(data?.locations || []);

  let searchQuery: string = $state(page.url.searchParams.get("keyword") || "");
  let searchDebounceHandle: number | null = null;
  let searchInputRef: HTMLInputElement | null = $state(null);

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
  }) => {
    if (!address) return "—";
    const parts = [
      address.address_line,
      address.area?.name,
      address.country,
      address.postal_code,
    ].filter(Boolean);
    return parts.join(", ");
  };

  const handleCreateParent = () => {
    goto("/busines-entities/locations/create?isParent=1");
  };
  const handleCreateChild = (parentId: string) => {
    goto(`/busines-entities/locations/create?isParent=0&parentId=${parentId}`);
  };

  const handleDelete = async (id: string) => {
    try {
      await deleteLocation(id);
      toast.success("Location deleted successfully");
      window.location.reload();
    } catch (e) {
      toast.error(String(e));
    }
  };

  afterNavigate(() => {
    queueMicrotask(() => searchInputRef?.focus());
  });

  $effect(() => {
    const keyword = (searchQuery || "").trim();
    const currentKeyword = page.url.searchParams.get("keyword") || "";
    if (keyword === currentKeyword) return;
    if (searchDebounceHandle) window.clearTimeout(searchDebounceHandle);
    searchDebounceHandle = window.setTimeout(() => {
      const params = new URLSearchParams(page.url.searchParams);
      if (keyword) params.set("keyword", keyword);
      else params.delete("keyword");
      goto(`?${params.toString()}`, { replaceState: true, noScroll: true });
    }, 600);
  });
</script>

<Card class="flex flex-col p-4">
  <div class="flex items-center justify-between">
    <div class="text-lg font-semibold">List Locations</div>
    <Button onclick={handleCreateParent}>
      <PlusIcon class="mr-2 h-4 w-4" />
      Create Location
    </Button>
  </div>
  {#if dataLocations}
    <div class="flex flex-col gap-2">
      <div class="w-full sm:w-1/2 md:w-1/3">
        <div class="relative">
          <SearchIcon
            class="text-muted-foreground absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2"
          />
          <Input
            bind:ref={searchInputRef}
            placeholder="Search locations"
            bind:value={searchQuery}
            class="w-full pl-10"
            autofocus
            aria-label="Search locations"
          />
        </div>
      </div>
      <div class="border-border overflow-hidden rounded-lg border">
        <Table.Root class="w-full">
          <Table.Header>
            <Table.Row class="border-border border-b">
              <Table.Head class="font-semibold">No</Table.Head>
              <Table.Head class="font-semibold">Name</Table.Head>
              <Table.Head class="font-semibold">Address</Table.Head>
              <Table.Head class="font-semibold">Level</Table.Head>
              <Table.Head class="font-semibold">Actions</Table.Head>
            </Table.Row>
          </Table.Header>
          <Table.Body>
            {#each dataLocations as location, index}
              <Table.Row
                class="border-border hover:bg-muted/50 border-b transition-colors"
              >
                <Table.Cell>{index + 1}</Table.Cell>
                <Table.Cell>{location.name ?? "—"}</Table.Cell>
                <Table.Cell>{formatAddress(location.address)}</Table.Cell>
                <Table.Cell>{location.level ?? "—"}</Table.Cell>
                <Table.Cell>
                  <ActionsTable
                    data={{
                      // availableActions: location?.available_actions || [],
                      availableActions: ["EDIT", "DELETE", "VIEW", "CREATE_CHILD"],
                      actions: {
                        handleDetails: () => {
                          if (!location?.address?.area?.id || !location.id) {
                            toast.error("Location or area ID is missing");
                            return;
                          };
                          goto(
                            `/busines-entities/locations/details?id=${location.id}&locationId=${location.address.area.id}`
                          );
                        },
                        handleUpdate: () => {
                          if (!location?.address?.area?.id || !location.id) {
                            toast.error("Location or area ID is missing");
                            return;
                          };
                          goto(
                            `/busines-entities/locations/edit?id=${location.id}&locationId=${location.address.area.id}`
                          );
                        },
                        handleDelete: () => handleDelete(location.id ?? ""),
                        handleApprove: () => {},
                        handleReject: () => {},
                        handleCancelDelete: () => {},
                        handleCancelEdit: () => {},
                        handleCreateChild: () => handleCreateChild(location.id ?? ""),
                      },
                    }}
                  />
                </Table.Cell>
              </Table.Row>
            {/each}
            {#if (dataLocations || []).length === 0}
              <Table.Row>
                <Table.Cell
                  colspan={8}
                  class="text-muted-foreground py-8 text-center"
                >
                  No data found matching your search criteria.
                </Table.Cell>
              </Table.Row>
            {/if}
          </Table.Body>
        </Table.Root>
      </div>
    </div>
  {/if}
</Card>
