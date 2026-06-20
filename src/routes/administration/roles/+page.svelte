<script lang="ts">
    import { afterNavigate, goto } from '$app/navigation';
    import { page } from '$app/state';
    import ActionsTable from '$lib/components/actions-table.svelte';
    import PagingControls from '$lib/components/paging-controls.svelte';
    import Button from '$lib/components/ui/button/button.svelte';
    import { Card } from '$lib/components/ui/card';
    import { Input } from '$lib/components/ui/input';
    import * as Table from '$lib/components/ui/table';
    import { LIMIT_DATA_TABLE } from '$lib/constants/index.js';
    import { getUserActionPage } from '$lib/utils';
    import SearchIcon from '@lucide/svelte/icons/search';
    import { toast } from 'svelte-sonner';
    import { approveRole, deleteRole, rejectRole } from '../../api/roles/helpers.js';
	const { data } = $props();

	const path = page.url.pathname;

	// Derive current page from URL params (source of truth) to avoid glitches
	const currentPageParam = $derived<() => number>(() =>
		Number(page.url.searchParams.get('page') ?? '1')
	);
	let loading: boolean = $state(false);
	const dataRoles = $derived(data?.roles ?? []);
	const dataUserMenus = $derived(data?.userMenus ?? []);

    // Search state and input ref to preserve focus across navigations
    let searchQuery: string = $state(page.url.searchParams.get('keyword') || '');
    let searchDebounceHandle: number | null = null;
    let searchInputRef: HTMLInputElement | null = $state(null);

	// Display contents from server (no client-side filtering)
	const baseDataContents = $derived(dataRoles?.contents ?? []);

	const { isCanCreate } = $derived(getUserActionPage(path, dataUserMenus));

	const handleChangePage = (isNextPage: boolean) => {
		loading = true;
		// Use UI page from URL (1-based) to compute the next page reliably
		const uiPage = currentPageParam();
		const newPage = isNextPage ? uiPage + 1 : uiPage - 1;

		// add page to url params
		const params = new URLSearchParams(page.url.searchParams);
		params.set('page', String(newPage));
        goto(`?${params.toString()}`, { replaceState: true, noScroll: true });

		// scroll to top
		window.scrollTo({ top: 0, behavior: 'smooth' });
		loading = false;
		// do not set local currentPage; rely on URL param and server data
	};

	const handleCreateRole = () => {
		goto('/administration/roles/create');
	};

	const handleUpdateRole = (id: string) => {
		// Navigate to role menus details page for updating menus/permissions
		goto(`/administration/roles/update?id=${id}`);
	};

	// Extra actions (placeholders for now to match requested menu)
	const handleDetailsRole = (id: string) => {
		// Navigate to role menus details page for updating menus/permissions
		goto(`/administration/roles/menus?id=${id}`);
	};

	const handleApproveRole = async (id: string) => {
		try {
			await approveRole(id);
			toast.success('Role approved successfully.');
			window.location.reload();
		} catch (error) {
			toast.error(`Failed to approve role: ${String(error)}`);
		}
	};

	const handleRejectRole = async (id: string) => {
		try {
			await rejectRole(id);
			toast.success('Role rejected successfully.');
			window.location.reload();
		} catch (error) {
			toast.error(`Failed to reject role: ${String(error)}`);
		}
	};

	const handleDeleteRole = async (id: string) => {
		try {
			await deleteRole(id);
			toast.success('Role deleted successfully.');
			window.location.reload();
		} catch (error) {
			toast.error(`Failed to delete role: ${String(error)}`);
		}
	};

	// Re-focus search input after client-side navigations so users can keep typing
    afterNavigate(() => {
        // Use microtask to ensure the element exists after navigation
        queueMicrotask(() => searchInputRef?.focus());
    });

	// use debounce mechanism to avoid multiple navigations
	$effect(() => {
		const keyword = (searchQuery || '').trim();
		const currentKeyword = page.url.searchParams.get('keyword') || '';
		// Avoid redundant navigations if keyword hasn't changed
		if (keyword === currentKeyword) return;
		if (searchDebounceHandle) window.clearTimeout(searchDebounceHandle);
		searchDebounceHandle = window.setTimeout(() => {
			const params = new URLSearchParams(page.url.searchParams);
			if (keyword) params.set('keyword', keyword);
			else params.delete('keyword');
			// Reset to first page when searching
			params.set('page', '1');
            goto(`?${params.toString()}`, { replaceState: true, noScroll: true });
        }, 1000);
    });
</script>

<!-- {#if isCanRead} -->
	<Card class="flex flex-col gap-2 p-4">
		<div class="flex w-full flex-row justify-between">
			<h3 class="text-lg font-semibold">List Roles</h3>
			{#if isCanCreate}
				<Button size="sm" variant="outline" onclick={() => handleCreateRole()}>+ Create Role</Button>
			{/if}
		</div>

		<div class="flex w-[30%] items-center gap-2">
			<div class="relative flex-1">
                <SearchIcon
                    class="text-muted-foreground absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 transform"
                />
                <Input
                    bind:ref={searchInputRef}
                    type="text"
                    placeholder="Search Roles..."
                    bind:value={searchQuery}
                    class="pl-10"
                    autofocus
                    aria-label="Search roles"
                />
            </div>
        </div>
		{#if dataRoles}
			<div class="border-border overflow-hidden rounded-lg border">
				<Table.Root class="w-full">
					<Table.Header>
						<Table.Row class="border-border border-b">
							<Table.Head class="font-semibold">No</Table.Head>
							<Table.Head class="font-semibold">Name</Table.Head>
							<Table.Head class="font-semibold">Description</Table.Head>
							<Table.Head class="font-semibold">Actions</Table.Head>
						</Table.Row>
					</Table.Header>
					<Table.Body>
						{#each baseDataContents as role, index}
							<Table.Row class="border-border hover:bg-muted/50 border-b transition-colors">
								<Table.Cell>
									{(currentPageParam() - 1) * LIMIT_DATA_TABLE + index + 1}</Table.Cell
								>
								<Table.Cell>{role.name}</Table.Cell>
								<Table.Cell>{role.description}</Table.Cell>
								<Table.Cell>
									<ActionsTable
										data={{
											availableActions: ["EDIT"],
											actions: {
												handleDetails: () => handleDetailsRole(role.id),
												handleUpdate: () => handleUpdateRole(role.id),
												handleDelete: () => handleDeleteRole(role.id),
												handleApprove: () => handleApproveRole(role.id),
												handleReject: () => handleRejectRole(role.id)
											}
										}}
									/>
								</Table.Cell>
							</Table.Row>
						{/each}
						{#if (baseDataContents || []).length === 0}
							<Table.Row>
								<Table.Cell colspan={8} class="text-muted-foreground py-8 text-center">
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
				disablePrev={currentPageParam() <= 1}
				disableNext={baseDataContents.length < LIMIT_DATA_TABLE}
				onPrev={() => handleChangePage(false)}
				onNext={() => handleChangePage(true)}
			>
				{#snippet summary()}
					Page {currentPageParam()} of {dataRoles.total_pages}
					• Total elements: {dataRoles.total_elements}
				{/snippet}
			</PagingControls>
		{/if}
	</Card>
<!-- {:else}
	<NoPermission />
{/if} -->
