<script lang="ts">
  import { goto } from "$app/navigation";
  import ActionsTable from "$lib/components/actions-table.svelte";
  import Button from "$lib/components/ui/button/button.svelte";
  import Card from "$lib/components/ui/card/card.svelte";
  import * as Table from "$lib/components/ui/table";
  import TabsContent from "$lib/components/ui/tabs/tabs-content.svelte";
  import TabsList from "$lib/components/ui/tabs/tabs-list.svelte";
  import TabsTrigger from "$lib/components/ui/tabs/tabs-trigger.svelte";
  import Tabs from "$lib/components/ui/tabs/tabs.svelte";
  import type { Holiday } from "$lib/models/types";
  import ChevronDownIcon from "@lucide/svelte/icons/chevron-down";
  import ChevronUpIcon from "@lucide/svelte/icons/chevron-up";
  import CircleCheckIcon from "@lucide/svelte/icons/circle-check";
  import { toast } from "svelte-sonner";
  import { deleteHoliday } from "../../api/holidays/helpers";

  const { data } = $props();
  // Use server-sourced holidays data (no dummy data)
  const serverHolidays: Holiday[] = $derived(data.holidays ?? []);

  let mode: "timeline" | "table" = $state("table");

  type SortKey = "date" | "day" | "public_holiday";
  let sortKey: SortKey = $state("date");
  let sortDir: "asc" | "desc" = $state("asc");

  function compare(a: Holiday, b: Holiday) {
    switch (sortKey) {
      case "date": {
        const da = new Date(a.holiday_date || "").getTime();
        const db = new Date(b.holiday_date || "").getTime();
        return sortDir === "asc" ? da - db : db - da;
      }
      case "day": {
        const da = new Date(a.holiday_date || "").getDay();
        const db = new Date(b.holiday_date || "").getDay();
        return sortDir === "asc" ? da - db : db - da;
      }
      case "public_holiday": {
        const ta = a.national ? 1 : 0;
        const tb = b.national ? 1 : 0;
        return sortDir === "asc" ? ta - tb : tb - ta;
      }
    }
  }

  const sorted = $derived(serverHolidays.slice().sort(compare));

  function daysAway(iso: string) {
    const today = new Date();
    const d = new Date(iso);
    const diffMs = d.getTime() - today.setHours(0, 0, 0, 0);
    return Math.ceil(diffMs / (1000 * 60 * 60 * 24));
  }

  function setSort(sk: SortKey) {
    if (sortKey === sk) {
      sortDir = sortDir === "asc" ? "desc" : "asc";
    } else {
      sortKey = sk;
      sortDir = "asc";
    }
  }

  const currentMonthLabel = $derived(
    new Date().toLocaleDateString("id-ID", { month: "long", year: "numeric" })
  );

  const groupedByMonth = $derived.by(() => {
    const groups: { label: string; items: Holiday[] }[] = [];
    for (const h of sorted) {
      const label = new Date(h.holiday_date || "").toLocaleDateString("id-ID", {
        month: "long",
        year: "numeric",
      });
      let g = groups.find((x) => x.label === label);
      if (!g) {
        g = { label, items: [] };
        groups.push(g);
      }
      g.items.push(h);
    }
    return groups;
  });

  // Local helpers (replacing dummy data utilities)
  function formatDateLong(iso: string): string {
    const dt = new Date(iso);
    return dt.toLocaleDateString("id-ID", {
      day: "2-digit",
      month: "long",
      year: "numeric",
    });
  }
  function getDayName(iso: string): string {
    const dt = new Date(iso);
    return dt.toLocaleDateString("id-ID", { weekday: "long" });
  }

  const handleCreate = () => {
    goto("/busines-entities/holidays/create");
  };

  const handleDelete = async (id: string) => {
    try {
      await deleteHoliday(id);
      toast.success("Holiday deleted successfully");
      window.location.reload();
    } catch (e) {
      toast.error(String(e));
    }
  };
</script>

<Card class="flex flex-col p-4">
  <div class="flex items-center justify-between">
    <div class="text-lg font-semibold">Indonesian Public Holidays</div>
    <Button onclick={handleCreate}>+ Create Holiday</Button>
  </div>

  <!-- Mode Switch -->
  <div>
    <Tabs bind:value={mode}>
      <TabsList>
        <TabsTrigger value="table">Table Mode</TabsTrigger>
        <TabsTrigger value="timeline">Timeline Mode</TabsTrigger>
      </TabsList>

      <TabsContent value="timeline" class="mt-3">
        {#if sorted.length > 0}
          <div class="flex flex-col gap-4">
            {#each groupedByMonth as group}
              <div class="border-border rounded-lg border p-3">
                <div class="mb-2 flex items-center justify-between">
                  <div
                    class="text-sm font-medium {group.label ===
                    currentMonthLabel
                      ? 'text-foreground'
                      : 'text-muted-foreground'}"
                  >
                    {group.label}
                  </div>
                  {#if group.label === currentMonthLabel}
                    <span
                      class="bg-primary/10 text-primary rounded px-2 py-1 text-xs"
                      >Current Month</span
                    >
                  {/if}
                </div>
                <div class="relative">
                  <div
                    class="border-muted absolute left-0 top-0 h-full border-l-2"
                  ></div>
                  <div class="flex flex-col gap-1 pl-4">
                    {#each group.items as h}
                      <div
                        class="hover:bg-muted/50 relative flex items-start gap-3 rounded-md p-2 transition-colors"
                      >
                        <div
                          class="absolute left-0 -ml-[5px] mt-2 size-2 rounded-full {h.national
                            ? 'bg-red-500'
                            : 'bg-indigo-500'}"
                        ></div>
                        <div class="flex flex-col">
                          <div class="flex w-[200px] gap-1">
                            <div class="text-sm font-semibold">
                              {getDayName(h.holiday_date || "")},
                            </div>
                            <div class="text-sm font-semibold">
                              {formatDateLong(h.holiday_date || "")}
                            </div>
                          </div>
                          {#if daysAway(h.holiday_date || "") > 0}
                            <span class="text-muted-foreground text-xs"
                              >{daysAway(h.holiday_date || "")} days away</span
                            >
                          {/if}
                        </div>

                        <div class="flex-1">
                          <div class="text-sm font-medium">{h.name}</div>
                        </div>
                      </div>
                    {/each}
                  </div>
                </div>
              </div>
            {/each}
          </div>
        {:else}
          <div
            class="border-border text-muted-foreground rounded-lg border p-8 text-center"
          >
            No holidays found.
          </div>
        {/if}
      </TabsContent>

      <TabsContent value="table" class="mt-3">
        {#if sorted.length > 0}
          <div class="border-border overflow-hidden rounded-lg border">
            <Table.Root class="w-full">
              <Table.Header>
                <Table.Row class="border-border border-b">
                  <Table.Head class="font-semibold">No</Table.Head>
                  <Table.Head
                    class="cursor-pointer font-semibold"
                    onclick={() => setSort("date")}
                  >
                    Date
                    {#if sortKey === "date"}
                      {#if sortDir === "asc"}
                        <ChevronUpIcon class="inline size-4" />
                      {:else}
                        <ChevronDownIcon class="inline size-4" />
                      {/if}
                    {/if}
                  </Table.Head>
                  <Table.Head
                    class="cursor-pointer font-semibold"
                    onclick={() => setSort("day")}
                  >
                    Day
                    {#if sortKey === "day"}
                      {#if sortDir === "asc"}
                        <ChevronUpIcon class="inline size-4" />
                      {:else}
                        <ChevronDownIcon class="inline size-4" />
                      {/if}
                    {/if}
                  </Table.Head>
                  <Table.Head
                    class="cursor-pointer font-semibold"
                    onclick={() => setSort("public_holiday")}
                  >
                    Public Holiday?
                    {#if sortKey === "public_holiday"}
                      {#if sortDir === "asc"}
                        <ChevronUpIcon class="inline size-4" />
                      {:else}
                        <ChevronDownIcon class="inline size-4" />
                      {/if}
                    {/if}
                  </Table.Head>
                  <Table.Head class="font-semibold">Holiday Name</Table.Head>
                  <Table.Head class="font-semibold">Actions</Table.Head>
                </Table.Row>
              </Table.Header>
              <Table.Body>
                {#each sorted as h, index}
                  <Table.Row
                    class="border-border hover:bg-muted/50 border-b transition-colors"
                  >
                    <Table.Cell>{index + 1}</Table.Cell>
                    <Table.Cell
                      >{formatDateLong(h.holiday_date || "")}</Table.Cell
                    >
                    <Table.Cell>{getDayName(h.holiday_date || "")}</Table.Cell>
                    <Table.Cell class="pl-12">
                      <CircleCheckIcon
                        class={`inline size-4 ${h.national && index !== 1 ? "text-green-500" : "text-gray-500"}`}
                      />
                    </Table.Cell>
                    <Table.Cell>
                      <div class="text-sm font-medium">{h.name}</div>
                    </Table.Cell>
                    <Table.Cell>
                      <ActionsTable
                        data={{
                          // availableActions: h?.available_actions || ['EDIT'],
                          availableActions: ["EDIT", "VIEW", "DELETE"],
                          actions: {
                            handleDetails: () =>
                              goto(
                                `/busines-entities/holiday/details?id=${h.id}`
                              ),
                            handleUpdate: () =>
                              goto(`/busines-entities/holiday/edit?id=${h.id}`),
                            handleDelete: () => handleDelete(h.id ?? ""),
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
                {#if sorted.length === 0}
                  <Table.Row>
                    <Table.Cell
                      colspan={5}
                      class="text-muted-foreground py-8 text-center"
                      >No data found matching your search criteria.</Table.Cell
                    >
                  </Table.Row>
                {/if}
              </Table.Body>
            </Table.Root>
          </div>
        {:else}
          <div
            class="border-border text-muted-foreground rounded-lg border p-8 text-center"
          >
            No holidays found.
          </div>
        {/if}
      </TabsContent>
    </Tabs>
  </div>
</Card>
