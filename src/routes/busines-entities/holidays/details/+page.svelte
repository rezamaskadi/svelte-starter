<script lang="ts">
  import { goto } from "$app/navigation";
  import Button from "$lib/components/ui/button/button.svelte";
  import Card from "$lib/components/ui/card/card.svelte";
  import type { Holiday } from "$lib/models/types";
  import ChevronLeft from "@lucide/svelte/icons/chevron-left";
  import { toast } from "svelte-sonner";
  import { deleteHoliday } from "../../../api/holidays/helpers";

  const { data } = $props();
  const holiday = $derived(data.holiday as Holiday | null);

  const handleDelete = async () => {
    if (!holiday?.id) return;
    if (!confirm("Are you sure you want to delete this holiday?")) return;
    try {
      await deleteHoliday(holiday.id);
      toast.success("Holiday deleted successfully");
      goto("/busines-entities/holidays");
    } catch (e) {
      toast.error(String(e));
    }
  };
</script>

<div class="flex items-center gap-4 py-4">
  <Button
    variant="outline"
    size="icon"
    class="h-7 w-7"
    href="/busines-entities/holidays"
  >
    <ChevronLeft class="h-4 w-4" />
    <span class="sr-only">Back</span>
  </Button>
  <h1
    class="flex-1 shrink-0 whitespace-nowrap text-xl font-semibold tracking-tight sm:grow-0"
  >
    Holiday Details
  </h1>
</div>

<Card class="p-6">
  {#if holiday}
    <div class="grid gap-6">
      <div class="grid grid-cols-2 gap-4">
        <div>
          <h3 class="text-muted-foreground text-sm font-medium">Name</h3>
          <p class="mt-1 text-lg">{holiday.name}</p>
        </div>
        <div>
          <h3 class="text-muted-foreground text-sm font-medium">Date</h3>
          <p class="mt-1 text-lg">
            {new Date(holiday.holiday_date || "").toLocaleDateString("id-ID", {
              weekday: "long",
              year: "numeric",
              month: "long",
              day: "numeric",
            })}
          </p>
        </div>
        <div>
          <h3 class="text-muted-foreground text-sm font-medium">Type</h3>
          <p class="mt-1 text-lg">
            <span
              class={`inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-medium ${
                holiday.national
                  ? "bg-red-100 text-red-800"
                  : "bg-green-100 text-green-800"
              }`}
            >
              {holiday.national ? "National Holiday" : "Regular Holiday"}
            </span>
          </p>
        </div>
        <div>
          <h3 class="text-muted-foreground text-sm font-medium">Status</h3>
          <p class="mt-1 text-lg">
            <span
              class={`inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-medium ${
                holiday.is_active
                  ? "bg-blue-100 text-blue-800"
                  : "bg-gray-100 text-gray-800"
              }`}
            >
              {holiday.is_active ? "Active" : "Inactive"}
            </span>
          </p>
        </div>
      </div>

      <div class="flex justify-end gap-2 pt-4">
        <Button variant="outline" onclick={handleDelete}>Delete</Button>
        <Button href={`/busines-entities/holiday/edit?id=${holiday.id}`}
          >Edit</Button
        >
      </div>
    </div>
  {:else}
    <div class="text-muted-foreground py-8 text-center">
      {data.message || "Holiday not found"}
    </div>
  {/if}
</Card>
