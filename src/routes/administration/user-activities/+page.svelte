<script lang="ts">
	import { goto } from '$app/navigation';
	import { page } from '$app/state';
	import NoPermission from '$lib/components/no-permission.svelte';
	import PagingControls from '$lib/components/paging-controls.svelte';
	import { Card } from '$lib/components/ui/card';
	import * as Table from '$lib/components/ui/table/index';
	import { LIMIT_DATA_TABLE } from '$lib/constants';
	import type { UserActivities } from '$lib/models/user/types';
	import { getUserActionPage } from '$lib/utils';

	// Item type derived from UserActivities.contents
	type ActivityItem = NonNullable<UserActivities['contents']>[number];

	const { data } = $props();
	const path = page.url.pathname;
	const dataUserMenus = $derived(data?.userMenus ?? []);
	const { isCanRead } = $derived(getUserActionPage(path, dataUserMenus));

	// Normalize server data to UserActivities shape (server may return either raw or wrapped)
	const activities = $derived<() => UserActivities>(() => {
		const u = data?.users as unknown;
		if (u && typeof u === 'object') {
			if ('contents' in u) return u as UserActivities;
			if ('data' in u) {
				const d = (u as { data?: unknown }).data;
				if (d && typeof d === 'object') {
					const dd = d as Partial<UserActivities>;
					return {
						contents: (dd.contents ?? []) as UserActivities['contents'],
						total_pages: dd.total_pages ?? 0,
						total_elements: dd.total_elements ?? 0,
						current_page: dd.current_page ?? 1
					} as UserActivities;
				}
			}
		}
		return { contents: [], total_pages: 0, total_elements: 0, current_page: 1 } as UserActivities;
	});

	const baseData = $derived<() => ActivityItem[]>(() => {
		const arr = activities()?.contents ?? [];
		return Array.isArray(arr) ? (arr as ActivityItem[]) : [];
	});

	const currentPage = $derived<() => number>(() =>
		Number(page.url.searchParams.get('page') ?? '1')
	);

	const goToPage = (pageNum: number) => {
		const nextPage = pageNum < 1 ? 1 : pageNum;
		const params = new URLSearchParams(page.url.search);
		params.set('page', String(nextPage));
		goto(`${page.url.pathname}?${params.toString()}`);
	};

	const formatDateTime = (s: string) => {
		return s ? new Date(s).toLocaleString() : '—';
	};
	const humanStatus = (n: number) => {
		switch (n) {
			case 10:
				return 'ACTIVE';
			case 0:
				return 'INACTIVE';
			default:
				return String(n);
		}
	};
</script>

{#if isCanRead}
	<Card class="flex flex-col gap-2 p-4">
		<div>
			<div class="flex w-full flex-row justify-between">
				<h3 class="text-lg font-semibold">User Activities</h3>
			</div>
		</div>

		<div class="border-border overflow-hidden rounded-lg border">
			<Table.Root class="w-full">
				<Table.Header>
					<Table.Row class="border-border border-b">
						<Table.Head class="font-semibold">No</Table.Head>
						<Table.Head class="font-semibold">Username</Table.Head>
						<Table.Head class="font-semibold">Description</Table.Head>
						<Table.Head class="font-semibold">Time</Table.Head>
						<Table.Head class="font-semibold">Status</Table.Head>
					</Table.Row>
				</Table.Header>
				<Table.Body>
					{#each baseData() as item, index (item.id)}
						<Table.Row class="border-border hover:bg-muted/50 border-b transition-colors">
							<Table.Cell class="font-medium">
								{(currentPage() - 1) * LIMIT_DATA_TABLE + index + 1}
							</Table.Cell>
							<Table.Cell>{item.user?.username ?? '—'}</Table.Cell>
							<Table.Cell>
								<div class="max-w-[24rem] truncate" title={item.description}>
									{item.description}
								</div>
							</Table.Cell>
							<Table.Cell>{formatDateTime(item.start_time)}</Table.Cell>
							<Table.Cell>{humanStatus(item.status)}</Table.Cell>
						</Table.Row>
					{/each}
					{#if baseData().length === 0}
						<Table.Row>
							<Table.Cell colspan={9} class="text-muted-foreground py-8 text-center">
								No activities found.
							</Table.Cell>
						</Table.Row>
					{/if}
				</Table.Body>
			</Table.Root>
		</div>

		<!-- Pagination -->
		<PagingControls
			className="mt-4"
			disablePrev={currentPage() <= 1}
			disableNext={baseData().length < LIMIT_DATA_TABLE}
			showSpinner={false}
			onPrev={() => goToPage(currentPage() - 1)}
			onNext={() => goToPage(currentPage() + 1)}
		/>
	</Card>
{:else}
	<NoPermission />
{/if}
