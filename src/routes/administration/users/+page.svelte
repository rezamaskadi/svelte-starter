<script lang="ts">
  import { afterNavigate, goto } from "$app/navigation";
  import { page } from "$app/state";
  import ActionsTable from "$lib/components/actions-table.svelte";
  import NoPermission from "$lib/components/no-permission.svelte";
  import PagingControls from "$lib/components/paging-controls.svelte";
  import Button from "$lib/components/ui/button/button.svelte";
  import Card from "$lib/components/ui/card/card.svelte";
  import { Input } from "$lib/components/ui/input";
  import * as Table from "$lib/components/ui/table";
  import { LIMIT_DATA_TABLE } from "$lib/constants";
  import { getUserActionPage } from "$lib/utils";
  import { toast } from "svelte-sonner";
  import {
    approveUser,
    deleteUser,
    rejectUser,
  } from "../../api/users/helpers.js";

  const { data } = $props();

  const path = page.url.pathname;

  const currentPage = $derived<() => number>(() =>
    Number(page.url.searchParams.get("page") ?? "1")
  );
  let loading: boolean = $state(false);

  const dataUsers = $derived(data?.users ?? []);
  const dataUserMenus = $derived(data?.userMenus ?? []);

  // Server-side search: bind input to `keyword` URL param and debounce navigation
  let searchQuery: string = $state(page.url.searchParams.get("keyword") || "");
  let searchDebounceHandle: number | null = null;
  let searchInputRef: HTMLInputElement | null = $state(null);

  // Display contents from server (no client-side filtering)
  const baseDataContents = $derived(dataUsers?.contents ?? []);

  const { isCanCreate, isCanRead } = $derived(
    getUserActionPage(path, dataUserMenus)
  );

  // Basic validation helper for missing values
  const isMissing = (v: unknown) =>
    v === null ||
    v === undefined ||
    (typeof v === "string" && v.trim().length === 0) ||
    (Array.isArray(v) && v.length === 0);

  const handleChangePage = (isNextPage: boolean) => {
    loading = true;
    // Use UI page from URL (1-based) to compute the next page reliably
    const uiPage = currentPage();
    const newPage = isNextPage ? uiPage + 1 : uiPage - 1;

    // add page to url params
    const params = new URLSearchParams(page.url.searchParams);
    params.set("page", String(newPage));
    goto(`?${params.toString()}`, { replaceState: true, noScroll: true });

    // scroll to top
    window.scrollTo({ top: 0, behavior: "smooth" });
    loading = false;
    // do not set local currentPage; rely on URL param and server data
  };

  const handleCreateUser = () => {
    goto("/administration/users/create");
  };

  const handleDetailUser = (id: string) => {
    goto(`/administration/users/detail?id=${id}`);
  };

  const handleUpdateUser = (id: string) => {
    goto(`/administration/users/update?id=${id}`);
  };

  const handleDeleteUser = async (id: string) => {
    try {
      const result = await deleteUser(id);
      toast.success(result?.message ?? "User delete successfully");
      window.location.reload();
    } catch {
      toast.error("Failed to delete user");
      return;
    }
  };

  const handleApproveUser = async (id: string) => {
    try {
      const result = await approveUser(id);
      toast.success(result?.message ?? "User approve successfully");
      window.location.reload();
    } catch {
      toast.error("Failed to approve user");
      return;
    }
  };

  const handleRejectUser = async (id: string) => {
    try {
      const result = await rejectUser(id);
      toast.success(result?.message ?? "User reject successfully");
      window.location.reload();
    } catch {
      toast.error("Failed to reject user");
      return;
    }
  };
  // Re-focus search input after client-side navigations so users can keep typing
  afterNavigate(() => {
    queueMicrotask(() => searchInputRef?.focus());
  });

  // use debounce mechanism to avoid multiple navigations
  $effect(() => {
    const keyword = (searchQuery || "").trim();
    const currentKeyword = page.url.searchParams.get("keyword") || "";
    // Avoid redundant navigations if keyword hasn't changed
    if (keyword === currentKeyword) return;
    if (searchDebounceHandle) window.clearTimeout(searchDebounceHandle);
    searchDebounceHandle = window.setTimeout(() => {
      const params = new URLSearchParams(page.url.searchParams);
      if (keyword) params.set("keyword", keyword);
      else params.delete("keyword");
      // Reset to first page when searching
      params.set("page", "1");
      goto(`?${params.toString()}`, { replaceState: true, noScroll: true });
    }, 1000);
  });
</script>

{#if isCanRead}
  <Card class="flex flex-col gap-2 p-4">
    <!-- Header -->
    <div class="flex w-full flex-row justify-between">
      <h3 class="text-lg font-semibold">Users</h3>
      {#if isCanCreate}
        <Button size="sm" variant="outline" onclick={() => handleCreateUser()}
          >+ Create Users</Button
        >
      {/if}
    </div>

    <!-- Searchbar -->
    <div class="flex w-full items-center justify-between gap-3">
      <div class="w-full sm:w-1/2 md:w-1/3">
        <Input
          bind:ref={searchInputRef}
          placeholder="Search name, username or email"
          bind:value={searchQuery}
          class="w-full"
          autofocus
          aria-label="Search users"
        />
      </div>
    </div>

    {#if dataUsers}
      <div class="border-border overflow-hidden rounded-lg border">
        <Table.Root class="w-full">
          <Table.Header>
            <Table.Row class="border-border border-b">
              <Table.Head class="font-semibold">No</Table.Head>
              <Table.Head class="font-semibold">Name</Table.Head>
              <Table.Head class="font-semibold">Image</Table.Head>
              <Table.Head class="font-semibold">Username</Table.Head>
              <Table.Head class="font-semibold">Email</Table.Head>
              <Table.Head class="font-semibold">Action</Table.Head>
            </Table.Row>
          </Table.Header>
          <Table.Body>
            {#each baseDataContents as user, index}
              <Table.Row
                class="border-border hover:bg-muted/50 border-b transition-colors"
              >
                <Table.Cell>
                  {(currentPage() - 1) * LIMIT_DATA_TABLE + index + 1}
                </Table.Cell>
                <Table.Cell
                  ><span
                    class={isMissing(user.name)
                      ? "text-muted-foreground italic"
                      : ""}>{user.name ?? "—"}</span
                  ></Table.Cell
                >
                <Table.Cell>
                  {#if user.image_id}
                    <img
                      src={`/api/images?id=${user.image_id}`}
                      alt={user.name ?? "User image"}
                      class="h-10 w-10 rounded object-cover"
                    />
                  {:else}
                    <div
                      class="border-border flex h-10 w-10 items-center justify-center rounded border text-[6px]"
                    >
                      No Image
                    </div>
                  {/if}
                </Table.Cell>
                <Table.Cell
                  ><span
                    class={isMissing(user.username)
                      ? "text-muted-foreground italic"
                      : ""}>{user.username ?? "—"}</span
                  ></Table.Cell
                >
                <Table.Cell
                  ><span
                    class={isMissing(user.email)
                      ? "text-muted-foreground italic"
                      : ""}>{user.email ?? "—"}</span
                  ></Table.Cell
                >
                <Table.Cell>
                  <ActionsTable
                    data={{
                      availableActions: user.available_actions || [],
                      actions: {
                        handleDetails: () => handleDetailUser(user.id),
                        handleUpdate: () => handleUpdateUser(user.id),
                        handleDelete: () => handleDeleteUser(user.id),
                        handleApprove: () => handleApproveUser(user.id),
                        handleReject: () => handleRejectUser(user.id),
                      },
                    }}
                  />
                </Table.Cell>
              </Table.Row>
            {/each}
            {#if (baseDataContents || []).length === 0}
              <Table.Row>
                <Table.Cell
                  colspan={12}
                  class="text-muted-foreground py-8 text-center"
                >
                  No data found matching your search criteria.
                </Table.Cell>
              </Table.Row>
            {/if}
          </Table.Body>
        </Table.Root>
      </div>
      <!-- Pagination -->
      <PagingControls
        loading={loading}
        disablePrev={currentPage() <= 1}
        disableNext={baseDataContents.length < LIMIT_DATA_TABLE}
        onPrev={() => handleChangePage(false)}
        onNext={() => handleChangePage(true)}
      >
        {#snippet summary()}
          Page {currentPage()} of {dataUsers.total_pages}
          • Total elements: {dataUsers.total_elements}
        {/snippet}
      </PagingControls>
    {/if}
  </Card>
{:else}
  <NoPermission />
{/if}
