<script lang="ts">
	import { goto } from '$app/navigation';
	import * as Collapsible from '$lib/components/ui/collapsible';
	import * as ContextMenu from '$lib/components/ui/context-menu';
	import * as Sidebar from '$lib/components/ui/sidebar';
	import { MAX_SHORTCUT_MENU } from '$lib/constants';
	import {
		createLocalStorageItem,
		readLocalStorageItems
	} from '$lib/hooks/crud-localstorage.svelte';
	import type { UserSidebarMenu } from '$lib/models/types';
	import ChevronRightIcon from '@lucide/svelte/icons/chevron-right';
	import { toast } from 'svelte-sonner';

	let { items }: { items: UserSidebarMenu[] } = $props();

	const handleOnClick = (url: string) => {
		if (url) {
			goto(url);
		}
	};

	const handleOnSelectShortcut = (item: UserSidebarMenu) => {
		const selectedShortcut = readLocalStorageItems<{ title: string; url: string; icon?: string }>(
			'selectedShortcut'
		);

		// Prevent more than MAX_SHORTCUT_MENU shortcuts
		if (selectedShortcut.length >= MAX_SHORTCUT_MENU) {
			toast.error('You can only select 7 shortcuts');
			return;
		}

		createLocalStorageItem('selectedShortcut', {
			title: item.title,
			url: item.url,
			icon: item.icon
		});
		toast.success('Shortcut added');
		window.location.reload();
	};
</script>

<Sidebar.Group>
	<Sidebar.Menu>
		{#each items as item, index (item.title + '-' + (item.url ?? '') + index)}
			{#if (item.children || []).length > 0}
				<Collapsible.Root open={item.isActive} class="group/collapsible">
					{#snippet child({ props })}
						<Sidebar.MenuItem {...props}>
							<Collapsible.Trigger>
								{#snippet child({ props })}
									<Sidebar.MenuButton {...props} tooltipContent={item.title}>
										{#if item.iconComponent}
											<item.iconComponent />
										{/if}
										<span>{item.title}</span>
										<ChevronRightIcon
											class="ml-auto transition-transform duration-200 group-data-[state=open]/collapsible:rotate-90"
										/>
									</Sidebar.MenuButton>
								{/snippet}
							</Collapsible.Trigger>
							<Collapsible.Content>
								<Sidebar.MenuSub>
									{#each item.children ?? [] as subItem, index (subItem.title + '-' + (subItem.url ?? '') + index)}
										<ContextMenu.Root>
											<ContextMenu.Trigger>
												<Sidebar.MenuSubItem>
													<Sidebar.MenuSubButton onclick={() => handleOnClick(subItem.url)}>
														{#snippet child({ props })}
															<Sidebar.MenuButton {...props} tooltipContent={subItem.title}>
																{#if subItem.iconComponent}
																	<subItem.iconComponent />
																{/if}
																<span>{subItem.title}</span>
															</Sidebar.MenuButton>
														{/snippet}
													</Sidebar.MenuSubButton>
												</Sidebar.MenuSubItem>
											</ContextMenu.Trigger>

											<ContextMenu.Content>
												<ContextMenu.Item onclick={() => handleOnSelectShortcut(subItem)}>
													+ Add to Shortcut
												</ContextMenu.Item>
											</ContextMenu.Content>
										</ContextMenu.Root>
									{/each}
								</Sidebar.MenuSub>
							</Collapsible.Content>
						</Sidebar.MenuItem>
					{/snippet}
				</Collapsible.Root>
			{:else}
				<Sidebar.MenuItem>
					<Sidebar.MenuButton tooltipContent={item.title} onclick={() => handleOnClick(item.url)}>
						{#if item.iconComponent}
							<item.iconComponent />
						{/if}
						<span>{item.title}</span>
					</Sidebar.MenuButton>
				</Sidebar.MenuItem>
			{/if}
		{/each}
	</Sidebar.Menu>
</Sidebar.Group>
