<script lang="ts">
	import { page } from '$app/state';
	import NoPermission from '$lib/components/no-permission.svelte';
	import Card from '$lib/components/ui/card/card.svelte';
	import * as Collapsible from '$lib/components/ui/collapsible';
	import { Separator } from '$lib/components/ui/separator';
	import { getMenuPage, getUserActionPage } from '$lib/utils';
	import ChevronRightIcon from '@lucide/svelte/icons/chevron-right';

	const { data } = $props();
	const path = page.url.pathname;
	const dataUserMenus = $derived(data?.userMenus ?? []);
	const dataMenus = $derived(getMenuPage(data?.menus || []));

	const { isCanRead } = $derived(getUserActionPage(path, dataUserMenus));
</script>

{#if isCanRead}
	<Card class="flex flex-col gap-2 p-4">
		<div class="flex items-center justify-between">
			<div class="text-lg font-semibold">List Menus</div>
		</div>
		<div class="flex flex-col gap-2">
			{#if dataMenus.length > 0}
				{#each dataMenus as item, index (item.title + '-' + (item.url ?? '') + index)}
					<Card class="flex flex-row p-4">
						{#if (item.children || []).length > 0}
							<Collapsible.Root open={item.isActive} class="group/collapsible">
								<Collapsible.Trigger class="flex flex-row items-center gap-2">
									{#if item.iconComponent}
										<item.iconComponent />
									{/if}
									<span>{item.title}</span>
									<ChevronRightIcon
										class="ml-auto size-4 transition-transform duration-200 group-data-[state=open]/collapsible:rotate-90"
									/>
								</Collapsible.Trigger>
								<Collapsible.Content class="mt-2 flex flex-row gap-2 px-3">
									<div class="flex flex-1 flex-col gap-2">
										{#each item.children ?? [] as subItem, index (subItem.title + '-' + (subItem.url ?? '') + index)}
											<div class="flex flex-row items-center gap-4">
												<Separator orientation="vertical" class="bg-chart-4" />
												<div class="flex flex-row items-center gap-2">
													{#if subItem.iconComponent}
														<subItem.iconComponent />
													{/if}
													<span>{subItem.title}</span>
												</div>
											</div>
										{/each}
									</div>
								</Collapsible.Content>
							</Collapsible.Root>
						{:else}
							<div class="flex flex-row items-center gap-2">
								{#if item.iconComponent}
									<item.iconComponent />
								{/if}
								<span>{item.title}</span>
							</div>
						{/if}
					</Card>
				{/each}
			{/if}
		</div>
	</Card>
{:else}
	<NoPermission />
{/if}
