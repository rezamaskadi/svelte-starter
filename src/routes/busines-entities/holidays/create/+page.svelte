<script lang="ts">
  import { goto } from "$app/navigation";
  import Button from "$lib/components/ui/button/button.svelte";
  import { Card, CardHeader } from "$lib/components/ui/card";
  import Checkbox from "$lib/components/ui/checkbox/checkbox.svelte";
  import Input from "$lib/components/ui/input/input.svelte";
  import Label from "$lib/components/ui/label/label.svelte";
  import type { Holiday } from "$lib/models/types";
  import ArrowLeftIcon from "@lucide/svelte/icons/arrow-left";
  import { toast } from "svelte-sonner";
  import { createHoliday } from "../../../api/holidays/helpers";

  let name = $state("");
  let holiday_date = $state("");
  let national = $state(false);
  let loading = $state(false);

  const handleSubmit = async (e: Event) => {
    e.preventDefault();
    loading = true;

    const payload: Holiday = {
      name,
      holiday_date: new Date(holiday_date).toISOString(),
      national,
      is_active: true,
    };

    try {
      await createHoliday(payload);
      toast.success("Holiday created successfully");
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
      <h2>Create Holiday</h2>
    </div>
  </CardHeader>
  <form onsubmit={handleSubmit} class="space-y-6 px-6">
    <div class="space-y-2">
      <Label for="name">Name</Label>
      <Input id="name" bind:value={name} required placeholder="Holiday Name" />
    </div>

    <div class="space-y-2">
      <Label for="date">Date</Label>
      <Input type="date" id="date" bind:value={holiday_date} required />
    </div>

    <div class="flex items-center space-x-2">
      <Checkbox id="national" bind:checked={national} />
      <Label for="national">National Holiday</Label>
    </div>

    <div class="flex justify-end gap-2">
      <Button variant="outline" href="/busines-entities/holidays">Cancel</Button
      >
      <Button type="submit" disabled={loading}>
        {loading ? "Creating..." : "Create Holiday"}
      </Button>
    </div>
  </form>
</Card>
