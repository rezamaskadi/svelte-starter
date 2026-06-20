<script lang="ts">
  import { afterNavigate, goto } from "$app/navigation";
  import { page } from "$app/state";
  import ActionsTable from "$lib/components/actions-table.svelte";
  import Button from "$lib/components/ui/button/button.svelte";
  import Card from "$lib/components/ui/card/card.svelte";
  import { Input } from "$lib/components/ui/input";
  import * as Select from "$lib/components/ui/select";
  import * as Table from "$lib/components/ui/table";
  import PlusIcon from "@lucide/svelte/icons/plus";
  import SearchIcon from "@lucide/svelte/icons/search";
  import { toast } from "svelte-sonner";
  import { deleteOrganization } from "../../api/organizations/helper";

  const { data } = $props();

  const dataOrganizations = $derived(data?.organizations || []);
  const locations = $derived(data?.locations || []);

  let selectedLocationId: string = $state(
    page.url.searchParams.get("locationId") || "",
  );
  const locationTriggerContent = $derived(
    selectedLocationId
      ? locations.find((l) => l.id === selectedLocationId)?.name ||
          "All locations"
      : "All locations",
  );

  let searchQuery: string = $state(page.url.searchParams.get("keyword") || "");
  let searchDebounceHandle: number | null = null;
  let searchInputRef: HTMLInputElement | null = $state(null);

  const handleCreateParent = () => {
    goto("/busines-entities/organizations/create?isParent=1");
  };

  const handleCreateChild = (parentId: string) => {
    goto(`/busines-entities/organizations/create?isParent=0&parentId=${parentId}`);
  };

  const handleDelete = async (id: string) => {
    try {
      await deleteOrganization(id);
      toast.success("Organization deleted successfully");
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

  $effect(() => {
    const currentLocationId = page.url.searchParams.get("locationId") || "";
    if (selectedLocationId === currentLocationId) return;
    const params = new URLSearchParams(page.url.searchParams);
    if (selectedLocationId) params.set("locationId", selectedLocationId);
    else params.delete("locationId");
    goto(`?${params.toString()}`, { replaceState: true, noScroll: true });
  });
</script>

<Card class="flex flex-col p-4">
  <div class="flex items-center justify-between">
    <div class="text-lg font-semibold">List Organizations</div>
    <Button onclick={handleCreateParent}>
      <PlusIcon class="mr-2 h-4 w-4" />
      Create Organization
    </Button>
  </div>
  {#if dataOrganizations}
    <div class="flex flex-col gap-2">
      <div class="flex w-full flex-col justify-between gap-2 sm:flex-row sm:items-center sm:gap-3">
        <div class="w-full sm:w-1/2 md:w-1/3">
          <div class="relative">
            <SearchIcon
              class="text-muted-foreground absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2"
            />
            <Input
              bind:ref={searchInputRef}
              placeholder="Search organizations"
              bind:value={searchQuery}
              class="w-full pl-10"
              autofocus
              aria-label="Search organizations"
            />
          </div>
        </div>

        <div class="w-full sm:w-1/2 md:w-1/3">
          <Select.Root type="single" bind:value={selectedLocationId}>
            <Select.Trigger class="w-full truncate">
              {locationTriggerContent}
            </Select.Trigger>
            <Select.Content>
              <Select.Item value="" label="All locations"
                >All locations</Select.Item
              >
              {#each locations as loc (loc.id)}
                <Select.Item value={loc.id} label={loc.name}>
                  {loc.name}
                </Select.Item>
              {/each}
            </Select.Content>
          </Select.Root>
        </div>
      </div>
      <div class="border-border overflow-hidden rounded-lg border">
      <Table.Root class="w-full">
        <Table.Header>
          <Table.Row class="border-border border-b">
            <Table.Head class="font-semibold">No</Table.Head>
            <Table.Head class="font-semibold">Code</Table.Head>
            <Table.Head class="font-semibold">Name</Table.Head>
            <Table.Head class="font-semibold">Description</Table.Head>
            <Table.Head class="font-semibold">Location</Table.Head>
            <Table.Head class="font-semibold">Actions</Table.Head>
          </Table.Row>
        </Table.Header>
        <Table.Body>
          {#each dataOrganizations as organization, index}
            <Table.Row
              class="border-border hover:bg-muted/50 border-b transition-colors"
            >
              <Table.Cell>{index + 1}</Table.Cell>
              <Table.Cell>{organization.code ?? "—"}</Table.Cell>
              <Table.Cell>{organization.name ?? "—"}</Table.Cell>
              <Table.Cell>{organization.description ?? "—"}</Table.Cell>
              <Table.Cell>{organization.location?.name ?? "—"}</Table.Cell>
              <Table.Cell>
                <ActionsTable
                  data={{
                    availableActions: ["EDIT", "DELETE", "VIEW", "CREATE_CHILD"],
                    actions: {
                      handleDetails: () =>
                        goto(
                          `/busines-entities/organizations/details?id=${organization.id}`
                        ),
                      handleUpdate: () =>
                        goto(
                          `/busines-entities/organizations/edit?id=${organization.id}`
                        ),
                      handleDelete: () => handleDelete(organization.id ?? ""),
                      handleApprove: () => {},
                      handleReject: () => {},
                      handleCancelDelete: () => {},
                      handleCancelEdit: () => {},
                      handleCreateChild: () => handleCreateChild(organization.id ?? ""),
                    },
                  }}
                />
              </Table.Cell>
            </Table.Row>
          {/each}
          {#if (dataOrganizations || []).length === 0}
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
