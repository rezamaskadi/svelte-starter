<script lang="ts">
	import { goto } from '$app/navigation';
	import * as Avatar from '$lib/components/ui/avatar';
	import { Button } from '$lib/components/ui/button';
	import * as DropdownMenu from '$lib/components/ui/dropdown-menu';
	import { Separator } from '$lib/components/ui/separator';
	import * as Sidebar from '$lib/components/ui/sidebar';
	import * as Tooltip from '$lib/components/ui/tooltip/index.js';
	import { MAX_SHORTCUT_MENU } from '$lib/constants';
	import { getAuthContext } from '$lib/context/auth';
	import {
		createLocalStorageItem,
		deleteLocalStorageItems,
		readLocalStorageItems
	} from '$lib/hooks/crud-localstorage.svelte';
	import type { UserMenu, UserSidebarMenu } from '$lib/models/types';
	import { getIcon, getMenuSidebar } from '$lib/utils';
	import CheckIcon from '@lucide/svelte/icons/check';
	import MoonIcon from '@lucide/svelte/icons/moon';
	import SquarePlusIcon from '@lucide/svelte/icons/square-plus';
	import SunIcon from '@lucide/svelte/icons/sun';
	import { toggleMode } from 'mode-watcher';
	import { toast } from 'svelte-sonner';

	const { setExpireTokenCookie } = getAuthContext();
	const {
		profile,
		userMenus = []
	}: { profile?: { name?: string; image_id?: string }; userMenus?: UserMenu[] } = $props();

	const userName = $derived.by(() => profile?.name || 'user');
	const imageId = $derived.by(() => profile?.image_id || '');
	const imageSrc = $derived.by(() =>
		imageId ? `/api/images?id=${imageId}` : 'https://github.com/shadcn.png'
	);

	const selectedShortcut = readLocalStorageItems<{ title: string; url: string; icon?: string }>(
		'selectedShortcut'
	);

	const userMenusListFlatten = $derived<UserSidebarMenu[]>(
		getMenuSidebar(userMenus).flatMap((item) => item.children ?? [])
	);

	const isMenuSelected = (item: UserSidebarMenu) => {
		return selectedShortcut.some((s) => s.url === item.url && s.title === item.title);
	};

	const handleOnSelectShortcut = (item: UserSidebarMenu, isSelected = false) => {
		const current = readLocalStorageItems<{ title: string; url: string; icon?: string }>(
			'selectedShortcut'
		);

		// remove from LS when already selected
		if (isSelected) {
			deleteLocalStorageItems<{ title: string; url: string; icon?: string }>(
				'selectedShortcut',
				(s) => s.url === item.url && s.title === item.title
			);
			toast.success('Shortcut removed');

			setTimeout(() => {
				window.location.reload();
			}, 1000);
			return;
		}

		// Prevent more than MAX_SHORTCUT_MENU shortcuts
		if (current.length >= MAX_SHORTCUT_MENU) {
			toast.error('You can only select 7 shortcuts');
			return;
		}

		// Prevent duplicates by url/title
		if (current.some((s) => s.url === item.url && s.title === item.title)) {
			toast.info('Shortcut already added');
			return;
		}

		createLocalStorageItem('selectedShortcut', {
			title: item.title,
			url: item.url,
			icon: item.icon
		});
		toast.success('Shortcut selected');
		setTimeout(() => {
			window.location.reload();
		}, 1000);
	};

	const handleToProfile = () => {
		goto('/profile');
	};
</script>

<header
	class="h-(--header-height) group-has-data-[collapsible=icon]/sidebar-wrapper:h-(--header-height) flex shrink-0 items-center gap-2 border-b transition-[width,height] ease-linear"
>
	<div class="flex w-full items-center gap-1 px-4 py-2 lg:gap-2 lg:px-6">
		<Sidebar.Trigger class="-ml-1" />
		<Separator orientation="vertical" class="mx-2 data-[orientation=vertical]:h-4" />
		<div class="flex items-center gap-2">
			{#each selectedShortcut as item, index (item.title + '-' + (item.url ?? '') + index)}
				<Tooltip.Root>
					<Tooltip.Trigger>
						<Button onclick={() => goto(item.url)}>
							{#if item.icon}
								{#await getIcon(item.icon) then Icon}
									<Icon />
								{/await}
							{:else}
								{item.title}
							{/if}
						</Button>
					</Tooltip.Trigger>
					<Tooltip.Content>{item.title}</Tooltip.Content>
				</Tooltip.Root>
			{/each}
			<DropdownMenu.Root>
				<DropdownMenu.Trigger>
					<Tooltip.Root>
						<Tooltip.Trigger>
							<Button variant="outline" size="icon"> 
								<SquarePlusIcon />
							</Button>
						</Tooltip.Trigger>
						<Tooltip.Content>Setup Shortcut</Tooltip.Content>
					</Tooltip.Root>
				</DropdownMenu.Trigger>
				<DropdownMenu.Content class="flex h-min-[200px] flex-col gap-2 overflow-y-auto">
					{#if userMenusListFlatten.length > 0}
						{#each userMenusListFlatten as item, index (item.title + '-' + (item.url ?? '') + index)}
							<DropdownMenu.Item
								class="group"
								onclick={() => handleOnSelectShortcut(item, isMenuSelected(item))}
							>
								{#if item.iconComponent}
									<item.iconComponent
										class="text-muted-foreground group-data-[highlighted]:text-accent-foreground h-4 w-4 transition-colors"
									/>
								{/if}
								<span>{item.title}</span>
								{#if isMenuSelected(item)}
									<CheckIcon />
								{/if}
							</DropdownMenu.Item>
						{/each}
					{:else}
						<div class="text-muted-foreground text-sm">No menu available</div>
					{/if}
				</DropdownMenu.Content>
			</DropdownMenu.Root>
		</div>
		<div class="ml-auto flex items-center gap-2">
			<DropdownMenu.Root>
				<DropdownMenu.Trigger class="dark:text-foreground hidden sm:flex">
					<div class="flex items-center gap-2">
						<Avatar.Root>
							<Avatar.Image src={imageSrc} alt={userName} />
						</Avatar.Root>
						<p class="text-sm font-medium">{userName}</p>
					</div>
				</DropdownMenu.Trigger>
				<DropdownMenu.Content>
					<DropdownMenu.Group>
						<DropdownMenu.Label>My Account</DropdownMenu.Label>
						<DropdownMenu.Separator />
						<DropdownMenu.Item onclick={handleToProfile}>Profile</DropdownMenu.Item>
						<DropdownMenu.Item onclick={() => setExpireTokenCookie()}>Sign out</DropdownMenu.Item>
						<DropdownMenu.Separator />
						<DropdownMenu.Item onclick={toggleMode}>
							<Button variant="outline" size="icon">
								<SunIcon
									class="h-[1.2rem] w-[1.2rem] rotate-0 scale-100 !transition-all dark:-rotate-90 dark:scale-0"
								/>
								<MoonIcon
									class="absolute h-[1.2rem] w-[1.2rem] rotate-90 scale-0 !transition-all dark:rotate-0 dark:scale-100"
								/>
							</Button>
							<DropdownMenu.Label>Switch Mode</DropdownMenu.Label>
						</DropdownMenu.Item>
					</DropdownMenu.Group>
				</DropdownMenu.Content>
			</DropdownMenu.Root>
		</div>
	</div>
</header>
