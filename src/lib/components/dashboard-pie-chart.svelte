<script lang="ts">
	import * as Card from '$lib/components/ui/card';
	import * as Chart from '$lib/components/ui/chart';
	import Label from '$lib/components/ui/label/label.svelte';
	import * as RadioGroup from '$lib/components/ui/radio-group';
	import { PieChart } from 'layerchart';

	type SortTypeItem = { value: string; label: string };

	type DashboardSummaryAssetNParticipant = {
		groupName?: string;
		totalTransfers?: number;
		totalBytesDownloaded?: number;
		errorCount?: number;
	};

	const SORT_TYPE_TOTAL_TRANSFERS = 'totalTransfers';
	const SORT_TYPE_TOTAL_BYTES_DOWNLOADED = 'totalBytesDownloaded';
	const SORT_TYPE_ERROR_COUNT = 'errorCount';

	const SORT_TYPE_DATA: SortTypeItem[] = [
		{ value: SORT_TYPE_TOTAL_TRANSFERS, label: 'Total Transfers' },
		{ value: SORT_TYPE_TOTAL_BYTES_DOWNLOADED, label: 'Total Bytes Downloaded' },
		{ value: SORT_TYPE_ERROR_COUNT, label: 'Error Count' }
	];

	let { title, data = [] as DashboardSummaryAssetNParticipant[] } = $props();

	let selectedSortTypeId = $state<string>(SORT_TYPE_DATA[0]?.value ?? '');
	let description = $derived<string>(
		`Sort by ${SORT_TYPE_DATA.find((item: SortTypeItem) => item.value === selectedSortTypeId)?.label ?? ''}`
	);

	const normalizeData = (data: DashboardSummaryAssetNParticipant[]) => {
		const getValue = (item: DashboardSummaryAssetNParticipant) => {
			if (selectedSortTypeId === SORT_TYPE_TOTAL_TRANSFERS) {
				return item.totalTransfers || 0;
			} else if (selectedSortTypeId === SORT_TYPE_TOTAL_BYTES_DOWNLOADED) {
				return item.totalBytesDownloaded || 0;
			} else if (selectedSortTypeId === SORT_TYPE_ERROR_COUNT) {
				return item.errorCount || 0;
			}
			return 0;
		};
		const normalizedDataRaw = data.map((item, index) => ({
			category: item.groupName || 'Uncategorized',
			value: getValue(item),
			color: `var(--chart-${index + 1})`
		}));

		const MAX_SLICES = 10;
		let normalizedData = normalizedDataRaw;
		if (normalizedDataRaw.length > MAX_SLICES) {
			const withNumeric = normalizedDataRaw.map((d) => ({
				...d,
				_numeric: typeof d.value === 'number' ? (d.value as number) : 0
			}));
			withNumeric.sort((a, b) => b._numeric - a._numeric);
			const topCount = MAX_SLICES - 1;
			const top = withNumeric.slice(0, topCount).map(({ _numeric, ...rest }) => (void _numeric, rest));
			const others = withNumeric.slice(topCount);
			const otherSum = others.reduce((sum, d) => sum + d._numeric, 0);
			const otherItem = {
				category: 'Other',
				value: otherSum,
				color: 'var(--chart-10)'
			};
			const final = [...top, otherItem];
			// Reassign colors to be contiguous from 1..N
			normalizedData = final.map((d, idx) => ({ ...d, color: `var(--chart-${idx + 1})` }));
		}

		const normalizedConfig = {
			value: { label: 'category' },
			...normalizedData.reduce(
				(acc, item) => ({
					...acc,
					[item.category]: {
						label: item.category,
						color: item.color
					}
				}),
				{}
			)
		};

		return { normalizedData, normalizedConfig };
	};

	let chartData = $derived.by(() => normalizeData(data).normalizedData || []);
	let chartConfig = $derived.by(() => normalizeData(data).normalizedConfig || {});

	const onSelectChange = (value: string) => {
		selectedSortTypeId = value;
	};
</script>

<Card.Root class="flex w-full flex-col">
	<Card.Header class="items-center">
		<Card.Title>{title}</Card.Title>
	</Card.Header>
	<!-- Sort type radio group (Shadcn) -->
	<div class="px-4 pb-2">
		<RadioGroup.RadioGroup
			bind:value={selectedSortTypeId}
			class="flex flex-wrap justify-between gap-3"
		>
			{#each SORT_TYPE_DATA as item}
				<div class="inline-flex items-center gap-2">
					<RadioGroup.RadioGroupItem
						value={item.value}
						id={`sort-${title}-${item.value}`}
						onchange={() => onSelectChange(item.value)}
					/>
					<Label for={`sort-${title}-${item.value}`} class="cursor-pointer text-sm"
						>{item.label}</Label
					>
				</div>
			{/each}
		</RadioGroup.RadioGroup>
	</div>

	<Card.Content class="flex-1">
		<Chart.Container config={chartConfig} class="mx-auto aspect-auto h-[260px]">
			<PieChart
				legend={{
					classes: {
						root: 'grid grid-rows-2 grid-flow-col gap-x-4 gap-y-2 justify-center overflow-visible w-full'
					}
				}}
				data={chartData}
				padding={{ bottom: 60 }}
				key="category"
				value="value"
				cRange={chartData.map((d) => d.color)}
				c="color"
				props={{
					pie: {
						motion: 'tween'
					}
				}}
			>
				{#snippet tooltip()}
					<Chart.Tooltip hideLabel />
				{/snippet}
			</PieChart>
		</Chart.Container>
	</Card.Content>
	<Card.Footer class="flex-col gap-2 text-sm">
		<div class="text-muted-foreground leading-none">{description}</div>
	</Card.Footer>
</Card.Root>
