<script lang="ts">
  import { goto } from "$app/navigation";
  import ActionsTable from "$lib/components/actions-table.svelte";
  import Button from "$lib/components/ui/button/button.svelte";
  import Card from "$lib/components/ui/card/card.svelte";
  import * as Table from "$lib/components/ui/table";
  import PlusIcon from "@lucide/svelte/icons/plus";
  import { toast } from "svelte-sonner";
  import { deleteJob } from "../../api/jobs/helpers";

  const { data } = $props();
  const dataJobs = $derived(data?.jobs || []);

  const handleCreate = () => {
    goto("/busines-entities/jobs/create");
  };

  const handleDelete = async (id: string) => {
    try {
      await deleteJob(id);
      toast.success("Job deleted successfully");
      window.location.reload();
    } catch (e) {
      toast.error(String(e));
    }
  };

  // Helper: check missing values
  const isMissing = (v: unknown) =>
    v === null ||
    v === undefined ||
    (typeof v === "string" && v.trim().length === 0) ||
    (Array.isArray(v) && v.length === 0);
</script>

<Card class="flex flex-col p-4">
  <div class="flex items-center justify-between">
    <div class="text-lg font-semibold">List Jobs</div>
    <Button onclick={handleCreate}>
      <PlusIcon class="mr-2 h-4 w-4" />
      Create Job
    </Button>
  </div>
  {#if dataJobs}
    <div class="border-border overflow-hidden rounded-lg border">
      <Table.Root class="w-full">
        <Table.Header>
          <Table.Row class="border-border border-b">
            <Table.Head class="font-semibold">No</Table.Head>
            <Table.Head class="font-semibold">Title</Table.Head>
            <Table.Head class="font-semibold">Description</Table.Head>
            <Table.Head class="font-semibold">Organization</Table.Head>
            <Table.Head class="font-semibold">Actions</Table.Head>
          </Table.Row>
        </Table.Header>
        <Table.Body>
          {#each dataJobs as job, index}
            <Table.Row
              class="border-border hover:bg-muted/50 border-b transition-colors"
            >
              <Table.Cell>{index + 1}</Table.Cell>
              <Table.Cell
                ><span
                  class={isMissing(job.title)
                    ? "text-muted-foreground italic"
                    : ""}>{job.title ?? "—"}</span
                ></Table.Cell
              >
              <Table.Cell
                ><span
                  class={isMissing(job.description)
                    ? "text-muted-foreground italic"
                    : ""}>{job.description ?? "—"}</span
                ></Table.Cell
              >
              <Table.Cell
                ><span
                  class={isMissing(job.organization?.name)
                    ? "text-muted-foreground italic"
                    : ""}>{job.organization?.name ?? "—"}</span
                ></Table.Cell
              >
              <Table.Cell>
                <ActionsTable
                  data={{
                    // availableActions: job?.available_actions || [],
                    availableActions: ['CREATE', 'EDIT', 'DELETE', 'VIEW'],
                    actions: {
                      handleDetails: () =>
                        goto(`/busines-entities/jobs/details?id=${job.id}`),
                      handleUpdate: () =>
                        goto(`/busines-entities/jobs/edit?id=${job.id}`),
                      handleDelete: () => handleDelete(job.id),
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
          {#if (dataJobs || []).length === 0}
            <Table.Row>
              <Table.Cell
                colspan={9}
                class="text-muted-foreground py-8 text-center"
              >
                No data found matching your search criteria.
              </Table.Cell>
            </Table.Row>
          {/if}
        </Table.Body>
      </Table.Root>
    </div>
  {/if}
</Card>
