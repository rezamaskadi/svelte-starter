<script lang="ts">
  import { goto } from "$app/navigation";
  import Button from "$lib/components/ui/button/button.svelte";
  import { Card, CardHeader } from "$lib/components/ui/card";
  import Checkbox from "$lib/components/ui/checkbox/checkbox.svelte";
  import ArrowLeftIcon from "@lucide/svelte/icons/arrow-left";

  import Input from "$lib/components/ui/input/input.svelte";
  import Label from "$lib/components/ui/label/label.svelte";
  import type { Holiday } from "$lib/models/types";
  import { toast } from "svelte-sonner";
  import { editHoliday } from "../../../api/holidays/helpers";

  const { data } = $props();
  const holiday = $derived(data.holiday as Holiday | null);

  let name = $state("");
  let holiday_date = $state("");
  let national = $state(false);
  let is_active = $state(true);
  let loading = $state(false);

  $effect(() => {
    if (holiday) {
      name = holiday.name || "";
      // Format date to YYYY-MM-DD for input type="date"
      if (holiday.holiday_date) {
        const d = new Date(holiday.holiday_date);
        holiday_date = d.toISOString().split("T")[0];
      }
      national = holiday.national || false;
      is_active = holiday.is_active ?? true;
    }
  });

  const handleSubmit = async (e: Event) => {
    e.preventDefault();
    if (!holiday?.id) return;
    loading = true;

    const payload: Partial<Holiday> = {
      name,
      holiday_date: new Date(holiday_date).toISOString(),
      national,
      is_active,
    };

    try {
      await editHoliday(holiday.id, payload);
      toast.success("Holiday updated successfully");
      goto("/busines-entities/holidays");
    } catch (err) {
      toast.error(String(err));
    } finally {
      loading = false;
    }
  };

  const handleToBack = () => {
    goto("/busines-entities/holidays");
  };
</script>

<Card>
  <CardHeader>
    <div class="flex items-center gap-2">
      <ArrowLeftIcon onclick={() => handleToBack()} />
      <h2>Edit Holiday</h2>
    </div>
  </CardHeader>
  {#if holiday}
    <form onsubmit={handleSubmit} class="space-y-6 px-6">
      <div class="space-y-2">
        <Label for="name">Name</Label>
        <Input
          id="name"
          bind:value={name}
          required
          placeholder="Holiday Name"
        />
      </div>

      <div class="space-y-2">
        <Label for="date">Date</Label>
        <Input type="date" id="date" bind:value={holiday_date} required />
      </div>

      <div class="flex items-center space-x-2">
        <Checkbox id="national" bind:checked={national} />
        <Label for="national">National Holiday</Label>
      </div>

      <div class="flex items-center space-x-2">
        <Checkbox id="is_active" bind:checked={is_active} />
        <Label for="is_active">Active</Label>
      </div>

      <div class="flex justify-end gap-2">
        <Button variant="outline" href="/busines-entities/holiday"
          >Cancel</Button
        >
        <Button type="submit" disabled={loading}>
          {loading ? "Updating..." : "Update Holiday"}
        </Button>
      </div>
    </form>
  {:else}
    <div class="text-muted-foreground py-8 text-center">
      {data.message || "Holiday not found"}
    </div>
  {/if}
</Card>
