<script lang="ts">
	import { page } from '$app/state';
	import NoPermission from '$lib/components/no-permission.svelte';
	import Button from '$lib/components/ui/button/button.svelte';
	import { Card } from '$lib/components/ui/card';
	import * as Dialog from '$lib/components/ui/dialog';
	import * as Table from '$lib/components/ui/table/index';
	import type { ActiveUser } from '$lib/models/active-user/types';
	import { getUserActionPage } from '$lib/utils';
	import { toast } from 'svelte-sonner';
	import { deleteActiveUser } from '../../api/active-users/helpers';

	const { data } = $props();
	const path = page.url.pathname;
	const dataUserMenus = $derived(data.userMenus ?? []);
	const { isCanRead } = $derived(getUserActionPage(path, dataUserMenus));

	let baseData = $derived<() => ActiveUser[]>(() => {
		const a = data?.activeUsers as ActiveUser[];
		return Array.isArray(a) ? (a as ActiveUser[]) : [];
	});

	let openDeleteDialog = $state(false);
	let pendingDeleteId: string | null = $state(null);

	function openDelete(id: string) {
		pendingDeleteId = id;
		openDeleteDialog = true;
	}

	async function confirmDelete() {
		const id = pendingDeleteId;
		if (!id) {
			openDeleteDialog = false;
			return;
		}
		try {
			const res = await deleteActiveUser(id);
			toast.success(res?.message ?? 'Active user deleted');
			setTimeout(() => {
				window.location.reload();
			}, 500);
		} catch (err) {
			toast.error(String(err));
		} finally {
			openDeleteDialog = false;
			pendingDeleteId = null;
		}
	}
</script>

{#if isCanRead}
	<Card class="flex flex-col gap-2 p-4">
		<div>
			<div class="flex w-full flex-row justify-between">
				<h3 class="text-lg font-semibold">Active Users</h3>
			</div>
		</div>

		<div class="border-border overflow-hidden rounded-lg border">
			<Table.Root class="w-full">
				<Table.Header>
					<Table.Row class="border-border border-b">
						<Table.Head class="font-semibold">No</Table.Head>
						<Table.Head class="font-semibold">Name</Table.Head>
						<Table.Head class="font-semibold">Username</Table.Head>
						<Table.Head class="font-semibold">Login Date</Table.Head>
						<Table.Head class="font-semibold">Expires At</Table.Head>
						<Table.Head class="font-semibold">Action</Table.Head>
					</Table.Row>
				</Table.Header>
				<Table.Body>
					{#each baseData() as item, index (item.id)}
						<Table.Row class="border-border hover:bg-muted/50 border-b transition-colors">
							<Table.Cell class="font-medium">{index + 1}</Table.Cell>
							<Table.Cell>{item.name}</Table.Cell>
							<Table.Cell>{item.user_name}</Table.Cell>
							<Table.Cell>{new Date(item.issue_at).toLocaleString()}</Table.Cell>
							<Table.Cell>{new Date(item.expires_at).toLocaleString()}</Table.Cell>
							<Table.Cell>
								<Button size="sm" variant="destructive" onclick={() => openDelete(item.id)}>
									Delete
								</Button>
							</Table.Cell>
						</Table.Row>
					{/each}
					{#if baseData().length === 0}
						<Table.Row>
							<Table.Cell colspan={6} class="text-muted-foreground py-8 text-center">
								No active users found.
							</Table.Cell>
						</Table.Row>
					{/if}
				</Table.Body>
			</Table.Root>
		</div>
		<!-- Delete confirmation dialog -->
		<Dialog.Root bind:open={openDeleteDialog}>
			<Dialog.Content>
				<Dialog.Header>
					<Dialog.Title>Delete Active User</Dialog.Title>
					<Dialog.Description>
						Are you sure you want to delete this active session? This action will log the user out.
					</Dialog.Description>
				</Dialog.Header>
				<Dialog.Footer>
					<Button
						variant="outline"
						onclick={() => {
							openDeleteDialog = false;
							pendingDeleteId = null;
						}}
					>
						Cancel
					</Button>
					<Button class="bg-red-600 text-white hover:bg-red-700" onclick={confirmDelete}>
						Delete
					</Button>
				</Dialog.Footer>
			</Dialog.Content>
		</Dialog.Root>
	</Card>
{:else}
	<NoPermission />
{/if}
