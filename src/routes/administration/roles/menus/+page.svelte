<script lang="ts">
	import { goto } from '$app/navigation';
	import { page } from '$app/state';
	import NoPermission from '$lib/components/no-permission.svelte';
	import Card from '$lib/components/ui/card/card.svelte';
	import Checkbox from '$lib/components/ui/checkbox/checkbox.svelte';
	import { lang } from '$lib/lang';
	import type { Content } from '$lib/server/role/roles';
	import { getUserActionPage } from '$lib/utils';
	import ArrowLeftIcon from '@lucide/svelte/icons/arrow-left';

	const { data } = $props();

	const path = page.url.pathname.replace('/menus', '');

	let runOnce = $state(false);
	let isAuthorityByMenuSelected = $state(false);

	// Tree-style state maps
	let checked: Record<string, boolean> = $state({});
	let indeterminate: Record<string, boolean> = $state({});
	let parentById: Record<string, string | null> = $state({});
	let childrenById: Record<string, string[]> = $state({});

	const roleMenus = $derived(data?.roleMenus as Content);
	const roleMenuItem = $derived(roleMenus?.menus || []);
	const isAuthorityByMenu = $derived(roleMenus?.is_authority_by_menu || false);
	const dataUserMenus = $derived(data?.userMenus ?? []);

	const { isCanRead } = $derived(getUserActionPage(path, dataUserMenus));

	function buildIndexes() {
		checked = {};
		indeterminate = {};
		parentById = {};
		childrenById = {};
		for (const menu of roleMenuItem) {
			parentById[menu.id] = null;
			childrenById[menu.id] = (menu.children ?? []).map((c) => c.id);
			if (!(menu.id in checked)) checked[menu.id] = Boolean(menu.is_selected);
			if (!(menu.id in indeterminate)) indeterminate[menu.id] = false;
			for (const sub of menu.children ?? []) {
				parentById[sub.id] = menu.id;
				const actions = String(sub.actions || '')
					.split(',')
					.map((a) => a.trim())
					.filter(Boolean);
				childrenById[sub.id] = actions.map((a) => `${sub.id}::action::${a}`);
				if (!(sub.id in checked)) checked[sub.id] = Boolean(sub.is_selected);
				if (!(sub.id in indeterminate)) indeterminate[sub.id] = false;
				const selectedActions = String(sub.selected_actions || '')
					.split(',')
					.map((a) => a.trim())
					.filter(Boolean);
				for (const a of actions) {
					const aid = `${sub.id}::action::${a}`;
					parentById[aid] = sub.id;
					childrenById[aid] = [];
					if (!(aid in checked)) checked[aid] = selectedActions.includes(a);
					if (!(aid in indeterminate)) indeterminate[aid] = false;
				}
			}
		}
	}

	function computeNodeState(nodeId: string) {
		const kids = childrenById[nodeId] ?? [];
		if (kids.length === 0) {
			indeterminate[nodeId] = false;
			return;
		}
		let allTrue = true;
		let allFalse = true;
		for (const cid of kids) {
			if (checked[cid] || indeterminate[cid]) allFalse = false;
			if (!checked[cid]) allTrue = false;
		}
		if (allTrue) {
			checked[nodeId] = true;
			indeterminate[nodeId] = false;
		} else if (allFalse) {
			checked[nodeId] = false;
			indeterminate[nodeId] = false;
		} else {
			checked[nodeId] = false;
			indeterminate[nodeId] = true;
		}
	}

	$effect(() => {
		if (runOnce) return;
		// Initialize indexes and derived parent states before first render
		if (roleMenuItem?.length) {
			buildIndexes();
			for (const id in parentById) computeNodeState(id);
		}
		isAuthorityByMenuSelected = isAuthorityByMenu;
		runOnce = true;
	});

	const goBack = () => {
		goto('/administration/roles');
	};
</script>

{#if isCanRead}
	<Card class="flex flex-col p-4">
		<div class="flex items-center gap-2">
			<ArrowLeftIcon onclick={goBack} />
			<div class="text-lg font-semibold">Role Menus Details</div>
		</div>

		{#if roleMenus}
			<div class="mt-1 grid grid-cols-1 gap-2 md:grid-cols-2">
				<div><span class="text-muted-foreground">Name:</span> {roleMenus.name}</div>
				<div><span class="text-muted-foreground">Code:</span> {roleMenus.code}</div>
				<div>
					<span class="text-muted-foreground">Active:</span>
					{roleMenus.is_active ? 'Yes' : 'No'}
				</div>
				<div><span class="text-muted-foreground">Menus:</span> {roleMenuItem.length}</div>
				<div class="md:col-span-2">
					<span class="text-muted-foreground">Description:</span>
					{roleMenus.description}
				</div>
			</div>
			<div class="flex items-center">
				<Checkbox
					bind:checked={isAuthorityByMenuSelected}
					class="data-[state=checked]:ring-primary/50 size-5 border-2 !bg-white shadow-sm data-[state=checked]:!bg-white data-[state=checked]:!text-black data-[state=checked]:ring-2 dark:!bg-white"
				/>
				<span class="ml-2">Is Authority By Menu</span>
			</div>
			{#if isAuthorityByMenuSelected}
				{#if roleMenuItem.length > 0}
					<Card class="border-muted-foreground/20 bg-muted-foreground/5 flex gap-1 border p-4">
						{#each roleMenuItem as menu}
							<div class="py-1">
								<div class="flex items-center gap-2">
									<Checkbox
										disabled
										checked={checked[menu.id] ?? false}
										indeterminate={indeterminate[menu.id] ?? false}
										class="data-[state=checked]:ring-primary/50 size-5 border-2 !bg-white shadow-sm data-[state=checked]:!bg-white data-[state=checked]:!text-black data-[state=checked]:ring-2 dark:!bg-white"
									/>
									<span class="font-medium">{menu.name}</span>
									<span class="text-muted-foreground text-xs">({menu.code})</span>
								</div>
								{#if menu.children && menu.children.length > 0}
									<div class="ml-6 space-y-1">
										{#each menu.children as child}
											<div class="flex items-center gap-2">
												<Checkbox
													disabled
													checked={checked[child.id] ?? false}
													indeterminate={indeterminate[child.id] ?? false}
													class="data-[state=checked]:ring-primary/50 size-5 border-2 !bg-white shadow-sm data-[state=checked]:!bg-white data-[state=checked]:!text-black data-[state=checked]:ring-2 dark:!bg-white"
												/>
												<span>{child.name}</span>
												<span class="text-muted-foreground text-xs">({child.code})</span>
											</div>
											{#if (child.actions || '').length > 0}
												<div class="ml-6 mt-1 flex flex-wrap items-center gap-2">
													{#each String(child.actions || '')
														.split(',')
														.map((a) => a.trim())
														.filter(Boolean) as action}
														<div class="flex items-center gap-2 rounded-md border px-2 py-1">
															<Checkbox
																disabled
																checked={checked[`${child.id}::action::${action}`] ?? false}
																indeterminate={indeterminate[`${child.id}::action::${action}`] ??
																	false}
																class="data-[state=checked]:ring-primary/50 size-4 border-2 !bg-white shadow-sm data-[state=checked]:!bg-white data-[state=checked]:!text-black data-[state=checked]:ring-2 dark:!bg-white"
															/>
															<span class="text-xs">
																{(lang as Record<string, { id: string; en: string }>)[action.trim()]
																	?.id ?? action}
															</span>
														</div>
													{/each}
												</div>
											{/if}
										{/each}
									</div>
								{/if}
							</div>
						{/each}
					</Card>
				{:else}
					<div
						class="text-muted-foreground col-span-full rounded-lg border border-dashed p-8 text-center"
					>
						No data menu for this role.
					</div>
				{/if}
			{/if}
		{/if}
	</Card>
{:else}
	<NoPermission />
{/if}
