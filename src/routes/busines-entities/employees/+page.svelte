<script lang="ts">
  import { afterNavigate, goto } from "$app/navigation";
  import { page } from "$app/state";
  import ActionsTable from "$lib/components/actions-table.svelte";
  import PagingControls from "$lib/components/paging-controls.svelte";
  import Card from "$lib/components/ui/card/card.svelte";
  import { Input } from "$lib/components/ui/input";
  import * as Table from "$lib/components/ui/table";
  import * as Tabs from "$lib/components/ui/tabs";
  import { LIMIT_DATA_TABLE } from "$lib/constants";
  import type { Employee as EmployeePage } from "$lib/models/employee/types";
  import type { User } from "$lib/models/types";
  import SearchIcon from "@lucide/svelte/icons/search";
  import { toast } from "svelte-sonner";

  import { deleteEmployee } from "../../api/employees/helpers";

  type EmployeeItem = EmployeePage["contents"][number];

  const { data } = $props();
  
  const employees = $derived((data?.employees ?? []) as EmployeeItem[]);
  const users = $derived((data?.users ?? []) as User[])
  const filteredUsers = $derived(users.filter((user) => user.user_type === "User"))
  const totalPages = $derived(data?.totalPages ?? 0);
  const currentPage = $derived<() => number>(() =>
    Number(page.url.searchParams.get("page") ?? "1")
  );
  const totalElements = $derived(data?.totalElements ?? 0);

  let searchQuery: string = $state(page.url.searchParams.get("keyword") || "");
  let searchDebounceHandle: number | null = null;
  let searchInputRef: HTMLInputElement | null = $state(null);

  let loading: boolean = $state(false);

  const handleDelete = async (id: string) => {
    try {
      await deleteEmployee(id);
      toast.success("Employee deleted successfully");
      window.location.reload();
    } catch (e) {
      toast.error(String(e));
    }
  };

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

  // Basic validation helper for missing values
  const isMissing = (v: unknown) =>
    v === null ||
    v === undefined ||
    (typeof v === "string" && v.trim().length === 0) ||
    (Array.isArray(v) && v.length === 0);

  afterNavigate(() => {
    queueMicrotask(() => searchInputRef?.focus());
  });

  const handleTabChange = (tab: string) => {
    const params = new URLSearchParams(page.url.searchParams);
    params.set("activeTab", tab);
    params.set("page", "1");
    goto(`?${params.toString()}`, { replaceState: true, noScroll: true });
  };

  $effect(() => {
    const keyword = (searchQuery || "").trim();
    const currentKeyword = page.url.searchParams.get("keyword") || "";
    if (keyword === currentKeyword) return;
    if (searchDebounceHandle) window.clearTimeout(searchDebounceHandle);
    searchDebounceHandle = window.setTimeout(() => {
      const params = new URLSearchParams(page.url.searchParams);
      if (keyword) params.set("keyword", keyword);
      else params.delete("keyword");
      params.set("page", "1");
      goto(`?${params.toString()}`, { replaceState: true, noScroll: true });
    }, 600);
  });
</script>

<Card class="flex flex-col p-4">
  <div class="flex items-center justify-between">
    <div class="flex flex-col">
      <div class="text-lg font-semibold">Employees</div>
      <div class="text-muted-foreground text-xs">
        Overview of employee positions, organizations, and contact information
      </div>
    </div>
  </div>

  <div class="w-full sm:w-1/2 md:w-1/3">
    <div class="relative">
      <SearchIcon
        class="text-muted-foreground absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2"
      />
      <Input
        bind:ref={searchInputRef}
        placeholder="Search Employees"
        bind:value={searchQuery}
        class="w-full pl-10"
        autofocus
        aria-label="Search Employees"
      />
    </div>
  </div>

  <Tabs.Root value="employee" class="w-full">
    <Tabs.List class="grid w-[40%] grid-cols-2">
      <Tabs.Trigger onclick={() => handleTabChange("employee")} value="employee">Employee</Tabs.Trigger>
      <Tabs.Trigger onclick={() => handleTabChange("new-employee")} value="new-employee">New Employee</Tabs.Trigger>
    </Tabs.List>
    <Tabs.Content value="employee">
      <div class="flex flex-col gap-2">
        <div class="border-border overflow-hidden rounded-lg border">
          <Table.Root class="w-full">
            <Table.Header>
              <Table.Row class="border-border border-b">
                <Table.Head class="font-semibold">No</Table.Head>
                <Table.Head class="font-semibold">Employee</Table.Head>
                <Table.Head class="font-semibold">Role &amp; Organization</Table.Head>
                <Table.Head class="font-semibold">Contact</Table.Head>
                <Table.Head class="font-semibold">Status</Table.Head>
                <Table.Head class="font-semibold">Actions</Table.Head>
              </Table.Row>
            </Table.Header>
            <Table.Body>
              {#each employees as employee, index (employee.id)}
                <Table.Row class="border-border hover:bg-muted/50 border-b transition-colors">
                  <Table.Cell>{index + 1}</Table.Cell>
                  <Table.Cell>
                    <div class="flex flex-col gap-0.5">
                      <div class="font-medium">{employee.name ?? "—"}</div>
                      <div class="text-muted-foreground text-xs">
                        {employee.employee_no ?? "—"} · {employee.username ?? "—"}
                      </div>
                    </div>
                  </Table.Cell>
                  <Table.Cell>
                    <div class="flex flex-col gap-0.5">
                      <div class="text-sm font-medium">
                        {employee.job?.title ?? "—"}
                      </div>
                      <div class="text-muted-foreground text-xs">
                        {employee.organization?.name ?? "—"}
                      </div>
                      <div class="text-muted-foreground text-xs">
                        {employee.location?.name ?? "—"}
                      </div>
                    </div>
                  </Table.Cell>
                  <Table.Cell>
                    <div class="flex flex-col gap-0.5">
                      <div class="text-sm">{employee.email ?? "—"}</div>
                      <div class="text-muted-foreground text-xs">
                        {employee.mobile_no ?? "—"}
                      </div>
                    </div>
                  </Table.Cell>
                  <Table.Cell>
                    <div class="flex flex-col gap-0.5">
                      <span
                        class={`inline-flex items-center rounded-full px-2 py-0.5 text-xs font-medium ${
                          employee.is_active
                            ? "bg-emerald-100 text-emerald-800 dark:bg-emerald-900/40 dark:text-emerald-200"
                            : "bg-red-100 text-red-800 dark:bg-red-900/40 dark:text-red-200"
                        }`}
                      >
                        {employee.is_active ? "Active" : "Inactive"}
                      </span>
                      <span class="text-muted-foreground text-xs">
                        {employee.employment_status ?? "—"}
                      </span>
                    </div>
                  </Table.Cell>
                  <Table.Cell>
                    <ActionsTable
                      data={{
                        availableActions: ["EDIT", "DELETE", "VIEW"],
                        actions: {
                          handleDetails: () =>
                            goto(`/busines-entities/employees/details?id=${employee.id}`),
                          handleUpdate: () =>
                            goto(`/busines-entities/employees/edit?id=${employee.id}&type=employee`),
                          handleDelete: () => handleDelete(employee.id ?? ""),
                          handleApprove: () => {},
                          handleReject: () => {},
                          handleCancelDelete: () => {},
                          handleCancelEdit: () => {},
                        },
                      }}
                    />
                  </Table.Cell>
                </Table.Row>
              {/each}

              {#if employees.length === 0}
                <Table.Row>
                  <Table.Cell colspan={6} class="text-muted-foreground py-8 text-center">
                    No data found matching your search criteria.
                  </Table.Cell>
                </Table.Row>
              {/if}
            </Table.Body>
          </Table.Root>
        </div>
        <PagingControls
          className="mt-4"
          loading={loading}
          disablePrev={currentPage() <= 1}
          disableNext={employees.length < LIMIT_DATA_TABLE}
          onPrev={() => handleChangePage(false)}
          onNext={() => handleChangePage(true)}
        >
          {#snippet summary()}
            Page {currentPage()} of {totalPages}
            • Total elements: {totalElements}
          {/snippet}
        </PagingControls>
      </div>
    </Tabs.Content>
    <Tabs.Content value="new-employee">
      <div class="flex flex-col gap-2"> 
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
              {#each filteredUsers as user, index}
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
                        availableActions: ["EDIT"],
                        actions: {
                          handleDetails: () => {},
                          handleUpdate: () =>
                            goto(`/busines-entities/employees/edit?id=${user.id}&type=user`),
                          handleDelete: () => {},
                          handleApprove: () => {},
                          handleReject: () => {},
                          handleCancelDelete: () => {},
                          handleCancelEdit: () => {},
                        },
                      }}
                    />
                  </Table.Cell>
                </Table.Row>
              {/each}
              {#if (filteredUsers || []).length === 0}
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
        <PagingControls
          className="mt-4"
          loading={loading}
          disablePrev={currentPage() <= 1}
          disableNext={users.length < LIMIT_DATA_TABLE}
          onPrev={() => handleChangePage(false)}
          onNext={() => handleChangePage(true)}
        >
          {#snippet summary()}
            Page {currentPage()} of {totalPages}
            • Total elements: {totalElements}
          {/snippet}
        </PagingControls>
      </div>
    </Tabs.Content>
  </Tabs.Root>
</Card>
