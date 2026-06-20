<script lang="ts">
	import Button from '$lib/components/ui/button/button.svelte';
	import * as Tooltip from '$lib/components/ui/tooltip/index.js';
	import { getUserActionRowData } from '$lib/utils';
	import BanIcon from '@lucide/svelte/icons/ban';
	import CheckIcon from '@lucide/svelte/icons/check';
	import ExternalLinkIcon from '@lucide/svelte/icons/external-link';
	import PencilIcon from '@lucide/svelte/icons/pencil';
	import TrashIcon from '@lucide/svelte/icons/trash';
	import XIcon from '@lucide/svelte/icons/x';

	interface ActionsBottomProps {
		availableActions?: string[];
		actions?: {
			handleDetails?: () => void;
			handleUpdate?: () => void;
			handleDelete?: () => void;
			handleApprove?: () => void;
			handleReject?: () => void;
			handleCancelDelete?: () => void;
			handleCancelEdit?: () => void;
		};
	}

	const DEFAULT_DATA: Required<ActionsBottomProps> = {
		availableActions: [],
		actions: {
			handleDetails: () => {},
			handleUpdate: () => {},
			handleDelete: () => {},
			handleApprove: () => {},
			handleReject: () => {},
			handleCancelDelete: () => {},
			handleCancelEdit: () => {}
		}
	};

	const { data = DEFAULT_DATA }: { data?: ActionsBottomProps } = $props();
	const { availableActions = DEFAULT_DATA.availableActions, actions = DEFAULT_DATA.actions } =
	$derived(data ?? DEFAULT_DATA);

	const {
		isCanReadDetails,
		isCanUpdate,
		isCanDelete,
		isCanApprove,
		isCanReject,
		isCanCancelEdit,
		isCanCancelDelete
	} = $derived(getUserActionRowData(availableActions));

	const {
		handleDetails,
		handleUpdate,
		handleDelete,
		handleApprove,
		handleReject,
		handleCancelDelete,
		handleCancelEdit
	} = $derived(actions);
</script>

{#if availableActions.length > 0}
	<div class="flex flex-row flex-wrap items-center gap-1">
		{#if isCanUpdate}
			<Tooltip.Root>
				<Tooltip.Trigger>
					<Button variant="outline" size="icon" aria-label="Update" onclick={handleUpdate}>
						<PencilIcon class="h-4 w-4" />
					</Button>
				</Tooltip.Trigger>
				<Tooltip.Content side="top">Update</Tooltip.Content>
			</Tooltip.Root>
		{/if}

		{#if isCanReadDetails}
			<Tooltip.Root>
				<Tooltip.Trigger>
					<Button variant="outline" size="icon" aria-label="Details" onclick={handleDetails}>
						<ExternalLinkIcon class="h-4 w-4" />
					</Button>
				</Tooltip.Trigger>
				<Tooltip.Content side="top">Details</Tooltip.Content>
			</Tooltip.Root>
		{/if}

		{#if isCanDelete}
			<Tooltip.Root>
				<Tooltip.Trigger>
					<Button variant="outline" size="icon" aria-label="Delete" onclick={handleDelete}>
						<TrashIcon class="h-4 w-4" />
					</Button>
				</Tooltip.Trigger>
				<Tooltip.Content side="top">Delete</Tooltip.Content>
			</Tooltip.Root>
		{/if}

		{#if isCanApprove}
			<Tooltip.Root>
				<Tooltip.Trigger>
					<Button variant="outline" size="icon" aria-label="Approve" onclick={handleApprove}>
						<CheckIcon class="h-4 w-4" />
					</Button>
				</Tooltip.Trigger>
				<Tooltip.Content side="top">Approve</Tooltip.Content>
			</Tooltip.Root>
		{/if}

		{#if isCanReject}
			<Tooltip.Root>
				<Tooltip.Trigger>
					<Button variant="outline" size="icon" aria-label="Reject" onclick={handleReject}>
						<XIcon class="h-4 w-4" />
					</Button>
				</Tooltip.Trigger>
				<Tooltip.Content side="top">Reject</Tooltip.Content>
			</Tooltip.Root>
		{/if}

		{#if isCanCancelEdit}
			<Tooltip.Root>
				<Tooltip.Trigger>
					<Button variant="outline" size="icon" aria-label="Cancel Edit" onclick={handleCancelEdit}>
						<BanIcon class="h-4 w-4" />
					</Button>
				</Tooltip.Trigger>
				<Tooltip.Content side="top">Cancel Edit</Tooltip.Content>
			</Tooltip.Root>
		{/if}

		{#if isCanCancelDelete}
			<Tooltip.Root>
				<Tooltip.Trigger>
					<Button
						variant="outline"
						size="icon"
						aria-label="Cancel Delete"
						onclick={handleCancelDelete}
					>
						<BanIcon class="h-4 w-4" />
					</Button>
				</Tooltip.Trigger>
				<Tooltip.Content side="top">Cancel Delete</Tooltip.Content>
			</Tooltip.Root>
		{/if}
	</div>
{:else}
	<div class="text-italic text-muted-foreground">No actions available.</div>
{/if}
