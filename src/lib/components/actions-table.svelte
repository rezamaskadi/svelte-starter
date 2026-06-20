<script lang="ts">
  import Button from "$lib/components/ui/button/button.svelte";
  import * as Dialog from "$lib/components/ui/dialog/index.js";
  import * as DropdownMenu from "$lib/components/ui/dropdown-menu";
  import * as Tooltip from "$lib/components/ui/tooltip/index.js";
  import { getUserActionRowData } from "$lib/utils";
  import BanIcon from "@lucide/svelte/icons/ban";
  import CheckIcon from "@lucide/svelte/icons/check";
  import ExternalLinkIcon from "@lucide/svelte/icons/external-link";
  import MoreVerticalIcon from "@lucide/svelte/icons/more-vertical";
  import PencilIcon from "@lucide/svelte/icons/pencil";
  import PlusIcon from "@lucide/svelte/icons/plus";
  import TrashIcon from "@lucide/svelte/icons/trash";
  import XIcon from "@lucide/svelte/icons/x";

  interface ActionTableProps {
    availableActions?: string[];
    isUseCustomRejectDialog?: boolean;
    actions?: {
      handleSubmit?: () => void;
      handleDetails?: () => void;
      handleUpdate?: () => void;
      handleDelete?: () => void;
      handleApprove?: () => void;
      handleReject?: () => void;
      handleCancelDelete?: () => void;
      handleCancelEdit?: () => void;
      handleCreateChild?: () => void;
    };
  }

  const DEFAULT_DATA = {
    availableActions: [],
    isUseCustomRejectDialog: false,
    actions: {
      handleSubmit: () => {},
      handleDetails: () => {},
      handleUpdate: () => {},
      handleDelete: () => {},
      handleApprove: () => {},
      handleReject: () => {},
      handleCancelDelete: () => {},
      handleCancelEdit: () => {},
      handleCreateChild: () => {},
    },
  };

  let isOpenDialogDelete = $state(false);
  let isOpenDialogApprove = $state(false);
  let isOpenDialogReject = $state(false);
  const { data }: { data: ActionTableProps } = $props();

  const {
    availableActions = DEFAULT_DATA.availableActions,
    actions = DEFAULT_DATA.actions,
    isUseCustomRejectDialog = DEFAULT_DATA.isUseCustomRejectDialog,
  } = $derived(data);

  const {
    isCanReadDetails,
    isCanUpdate,
    isCanDelete,
    isCanApprove,
    isCanReject,
    isCanCancelEdit,
    isCanCancelDelete,
    isCanSubmit,
    isCanMakerApprove,
    isCanMakerReject,
    isCanCreateChild,
  } = $derived(getUserActionRowData(availableActions));

  const {
    handleDetails,
    handleUpdate,
    handleDelete,
    handleApprove,
    handleReject,
    handleCancelDelete,
    handleCancelEdit,
    handleSubmit,
    handleCreateChild,
  } = $derived(actions);

  const handleDeleteDialog = () => {
    isOpenDialogDelete = !isOpenDialogDelete;
  };

  const handleApproveDialog = () => {
    isOpenDialogApprove = !isOpenDialogApprove;
  };

  const handleRejectDialog = () => {
    isOpenDialogReject = !isOpenDialogReject;
  };
</script>

{#if availableActions.length > 0}
  <div class="flex flex-row items-center gap-1">
    {#if (isCanApprove || isCanMakerApprove) && typeof handleApprove === "function"}
      <Tooltip.Root>
        <Tooltip.Trigger>
          <Button
            variant="outline"
            size="icon"
            aria-label="Approve"
            onclick={handleApproveDialog}
          >
            <CheckIcon class="h-4 w-4" />
          </Button>
        </Tooltip.Trigger>
        <Tooltip.Content side="top">Approve</Tooltip.Content>
      </Tooltip.Root>
    {/if}
    {#if isCanSubmit && typeof handleSubmit === "function"}
      <Tooltip.Root>
        <Tooltip.Trigger>
          <Button
            variant="outline"
            size="icon"
            aria-label="Submit"
            onclick={handleSubmit}
          >
            <CheckIcon class="h-4 w-4" />
          </Button>
        </Tooltip.Trigger>
        <Tooltip.Content side="top">Submit</Tooltip.Content>
      </Tooltip.Root>
    {/if}
    {#if isCanUpdate && typeof handleUpdate === "function"}
      <Tooltip.Root>
        <Tooltip.Trigger>
          <Button
            variant="outline"
            size="icon"
            aria-label="Update"
            onclick={handleUpdate}
          >
            <PencilIcon class="h-4 w-4" />
          </Button>
        </Tooltip.Trigger>
        <Tooltip.Content side="top">Update</Tooltip.Content>
      </Tooltip.Root>
    {/if}
    {#if isCanReadDetails && typeof handleDetails === "function"}
      <Tooltip.Root>
        <Tooltip.Trigger>
          <Button
            variant="outline"
            size="icon"
            aria-label="Details"
            onclick={handleDetails}
          >
            <ExternalLinkIcon class="h-4 w-4" />
          </Button>
        </Tooltip.Trigger>
        <Tooltip.Content side="top">Details</Tooltip.Content>
      </Tooltip.Root>
    {/if}
    {#if isCanDelete && typeof handleDelete === "function"}
      <Tooltip.Root>
        <Tooltip.Trigger>
          <Button
            variant="outline"
            size="icon"
            aria-label="Delete"
            onclick={handleDeleteDialog}
          >
            <TrashIcon class="h-4 w-4" />
          </Button>
        </Tooltip.Trigger>
        <Tooltip.Content side="top">Delete</Tooltip.Content>
      </Tooltip.Root>
    {/if}
    {#if isCanCreateChild && typeof handleCreateChild === "function"}
      <Tooltip.Root>
        <Tooltip.Trigger>
          <Button
            variant="outline"
            size="icon"
            aria-label="Create Child"
            onclick={handleCreateChild}
          >
            <PlusIcon class="h-4 w-4" />
          </Button>
        </Tooltip.Trigger>
        <Tooltip.Content side="top">Create Child</Tooltip.Content>
      </Tooltip.Root>
    {/if}



    <DropdownMenu.DropdownMenu>
      <DropdownMenu.DropdownMenuTrigger>
        <Button variant="outline" size="icon" aria-label="More actions">
          <MoreVerticalIcon class="h-4 w-4" />
        </Button>
      </DropdownMenu.DropdownMenuTrigger>
      <DropdownMenu.DropdownMenuContent>
        {#if isCanUpdate && typeof handleUpdate === "function"}
          <DropdownMenu.DropdownMenuItem onclick={handleUpdate}>
            <PencilIcon />
            Update
          </DropdownMenu.DropdownMenuItem>
        {/if}
        {#if isCanReadDetails && typeof handleDetails === "function"}
          <DropdownMenu.DropdownMenuItem onclick={handleDetails}>
            <ExternalLinkIcon />
            Details
          </DropdownMenu.DropdownMenuItem>
        {/if}
        {#if isCanDelete && typeof handleDelete === "function"}
          <DropdownMenu.DropdownMenuItem
            variant="destructive"
            onclick={handleDeleteDialog}
          >
            <TrashIcon />
            Delete
          </DropdownMenu.DropdownMenuItem>
        {/if}
        {#if (isCanApprove || isCanMakerApprove) && typeof handleApprove === "function"}
          <DropdownMenu.DropdownMenuItem onclick={handleApproveDialog}>
            <CheckIcon />
            Approve
          </DropdownMenu.DropdownMenuItem>
        {/if}
        {#if isCanSubmit && typeof handleSubmit === "function"}
          <DropdownMenu.DropdownMenuItem onclick={handleSubmit}>
            <CheckIcon />
            Submit
          </DropdownMenu.DropdownMenuItem>
        {/if}
        {#if (isCanReject || isCanMakerReject) && typeof handleReject === "function"}
          <DropdownMenu.DropdownMenuItem
            variant="destructive"
            onclick={isUseCustomRejectDialog
              ? handleReject
              : handleRejectDialog}
          >
            <XIcon />
            Reject
          </DropdownMenu.DropdownMenuItem>
        {/if}
        {#if isCanCancelEdit && typeof handleCancelEdit === "function"}
          <DropdownMenu.DropdownMenuItem onclick={handleCancelEdit}>
            <BanIcon />
            Cancel Edit
          </DropdownMenu.DropdownMenuItem>
        {/if}
        {#if isCanCancelDelete && typeof handleCancelDelete === "function"}
          <DropdownMenu.DropdownMenuItem onclick={handleCancelDelete}>
            <BanIcon />
            Cancel Delete
          </DropdownMenu.DropdownMenuItem>
        {/if}
      </DropdownMenu.DropdownMenuContent>
      <!-- DIALOG DELETE -->
      <Dialog.Root open={isOpenDialogDelete} onOpenChange={handleDeleteDialog}>
        <Dialog.Content>
          <Dialog.Header>
            <Dialog.Title>Apakah yakin menghapus ini?</Dialog.Title>
            <Dialog.Description
              >Data yang dihapus tidak dapat dikembalikan.</Dialog.Description
            >
            <Dialog.Footer>
              <Button size="sm" variant="outline" onclick={handleDeleteDialog}
                >No</Button
              >
              <Button size="sm" variant="destructive" onclick={handleDelete}
                >Yes</Button
              >
            </Dialog.Footer>
          </Dialog.Header>
        </Dialog.Content>
      </Dialog.Root>

      <!-- DIALOG APPROVE -->
      <Dialog.Root
        open={isOpenDialogApprove}
        onOpenChange={handleApproveDialog}
      >
        <Dialog.Content>
          <Dialog.Header>
            <Dialog.Title>Apakah yakin mengapprove ini?</Dialog.Title>
            <Dialog.Description
              >Status data akan berubah menjadi approved.</Dialog.Description
            >
            <Dialog.Footer>
              <Button size="sm" variant="outline" onclick={handleApproveDialog}
                >No</Button
              >
              <Button size="sm" variant="default" onclick={handleApprove}
                >Yes</Button
              >
            </Dialog.Footer>
          </Dialog.Header>
        </Dialog.Content>
      </Dialog.Root>

      <!-- DIALOG REJECT -->
      <Dialog.Root open={isOpenDialogReject} onOpenChange={handleRejectDialog}>
        <Dialog.Content>
          <Dialog.Header>
            <Dialog.Title>Apakah yakin me-reject ini?</Dialog.Title>
            <Dialog.Description
              >Status data akan berubah menjadi rejected.</Dialog.Description
            >
            <Dialog.Footer>
              <Button onclick={handleRejectDialog} size="sm" variant="outline"
                >No</Button
              >
              <Button size="sm" variant="destructive" onclick={handleReject}
                >Yes</Button
              >
            </Dialog.Footer>
          </Dialog.Header>
        </Dialog.Content>
      </Dialog.Root>
    </DropdownMenu.DropdownMenu>
  </div>
{:else}
  <div class="text-muted-foreground italic">No actions available.</div>
{/if}
