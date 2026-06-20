<script lang="ts">
	import { goto } from '$app/navigation';
	import { page } from '$app/state';
	import NoPermission from '$lib/components/no-permission.svelte';
	import { Button } from '$lib/components/ui/button';
	import { Card } from '$lib/components/ui/card';
	import { Checkbox } from '$lib/components/ui/checkbox';
	import { Input } from '$lib/components/ui/input';
	import { Label } from '$lib/components/ui/label';
	import { lang } from '$lib/lang';
	import type { Menus, RoleMenuRequest, RoleRequest } from '$lib/models/types';
	import { getMenuPage, getUserActionPage } from '$lib/utils';
	import ArrowLeftIcon from '@lucide/svelte/icons/arrow-left';
	import { toast } from 'svelte-sonner';
	import { createRole } from '../../../api/roles/helpers';

	const { data } = $props();

	const path = page.url.pathname.replace('/create', '');

	let formEl: HTMLFormElement | null = $state(null);
	let runOnce = $state(false);
	let checked: Record<string, boolean> = $state({});
	let indeterminate: Record<string, boolean> = $state({});
	let parentById: Record<string, string | null> = $state({});
	let childrenById: Record<string, string[]> = $state({});
	let isAuthorityByMenu = $state(false);

	const rawMenus = $derived((data?.menus ?? []) as Menus[]);
	const menusPage = $derived(getMenuPage(rawMenus));
	const dataUserMenus = $derived(data?.userMenus ?? []);
	const { isCanCreate } = $derived(getUserActionPage(path, dataUserMenus));

	function buildIndexes() {
		// Reset maps to avoid stale ids on reload
		checked = {};
		indeterminate = {};
		parentById = {};
		childrenById = {};
		for (const menu of menusPage) {
			parentById[menu.id] = null;
			childrenById[menu.id] = (menu.children ?? []).map((c) => c.id);
			if (!(menu.id in checked)) checked[menu.id] = false;
			if (!(menu.id in indeterminate)) indeterminate[menu.id] = false;
			for (const sub of menu.children ?? []) {
				parentById[sub.id] = menu.id;
				const actions = String(sub.actions || '')
					.split(',')
					.map((a) => a.trim())
					.filter(Boolean);
				childrenById[sub.id] = actions.map((a) => `${sub.id}::action::${a}`);
				if (!(sub.id in checked)) checked[sub.id] = false;
				if (!(sub.id in indeterminate)) indeterminate[sub.id] = false;
				for (const a of actions) {
					const aid = `${sub.id}::action::${a}`;
					parentById[aid] = sub.id;
					childrenById[aid] = [];
					if (!(aid in checked)) checked[aid] = false;
					if (!(aid in indeterminate)) indeterminate[aid] = false;
				}
			}
		}
	}

	function computeNodeState(nodeId: string) {
		const kids = childrenById[nodeId] ?? [];
		// Leaf nodes: do not recompute; keep explicit checked state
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
			checked[nodeId] = false; // parent becomes mixed (no indeterminate map here)
			indeterminate[nodeId] = true;
		}
	}

	function updateAncestorState(startId: string) {
		let p = parentById[startId];
		while (p) {
			computeNodeState(p);
			p = parentById[p];
		}
	}

	function setCheckedDeep(nodeId: string, next: boolean) {
		checked[nodeId] = next;
		indeterminate[nodeId] = false;
		for (const childId of childrenById[nodeId] ?? []) {
			setCheckedDeep(childId, next);
		}
	}

	$effect(() => {
		if (runOnce) return;
		// Initialize indexes and derived parent states before first render
		if (menusPage?.length) {
			buildIndexes();
			for (const id in parentById) computeNodeState(id);
		}
		runOnce = true;
	});

	function toggleMenu(id: string, checked: boolean) {
		setCheckedDeep(id, checked);
		updateAncestorState(id);
	}

	function buildRoleMenuNode(menu: Menus): RoleMenuRequest {
		const childNodes: RoleMenuRequest[] = (menu.children || [])
			.map((child) => buildRoleMenuNode(child))
			.filter(
				(n) =>
					n.is_selected || (n.children || []).length > 0 || (n.selected_actions || '').length > 0
			);

		const actions = String(menu.actions || '')
			.split(',')
			.map((a) => a.trim())
			.filter(Boolean);
		const selectedActions = actions.filter((a) => checked[`${menu.id}::action::${a}`]).join(',');

		const isSelected =
			Boolean(checked[menu.id]) ||
			childNodes.some((n) => n.is_selected) ||
			selectedActions.length > 0;

		return {
			id: menu.id,
			children: childNodes,
			is_selected: isSelected,
			selected_actions: isSelected ? selectedActions ? selectedActions : "VIEW" : '',
		};
	}

	function getSelectedRoleMenus(): RoleMenuRequest[] {
		const roots = menusPage.filter((m) => (m.level ?? 0) === 0);
		return roots
			.map((root) => buildRoleMenuNode(root))
			.filter(
				(n) =>
					n.is_selected || (n.children || []).length > 0 || (n.selected_actions || '').length > 0
			);
	}

	const handleToBack = () => {
		goto('/administration/roles');
	};

	const handleCreateRole = async () => {
		if (!formEl) return;
		const formData = new FormData(formEl);

		const code = String(formData.get('code') ?? '').trim();
		const name = String(formData.get('name') ?? '').trim();
		const description = String(formData.get('description') ?? '').trim();
		const is_authority_by_menu = isAuthorityByMenu;

		if (!code || !name || !description) {
			toast.error('Please fill in all required fields.');
			return;
		}

		const menusPayload = is_authority_by_menu ? getSelectedRoleMenus() : [];

		const payload: RoleRequest = {
			code,
			name,
			description,
			is_authority_by_menu,
			menus: menusPayload
		};

		try {
			const res = await createRole(payload);
			if (res?.error) {
				toast.error(res?.message ?? 'Failed to create role');
				return;
			}
			toast.success('Role created successfully');
			setTimeout(() => {
				window.location.href = '/administration/roles';
			}, 1000);
		} catch (err) {
			toast.error(String(err));
		}
	};
</script>

{#if isCanCreate}
	<Card>
		<div class="px-6">
			<div class="flex items-center gap-2">
				<ArrowLeftIcon onclick={() => handleToBack()} />
				<h2>Create Role</h2>
			</div>
		</div>
		<div class="px-6">
			<form class="space-y-6" bind:this={formEl}>
				<div class="space-y-2">
					<Label for="code">Code</Label>
					<Input
						id="code"
						name="code"
						placeholder="ROLE_CODE"
						required
						class="w-full rounded-lg border border-gray-300 px-4 py-3 transition-all duration-200 focus:border-transparent focus:ring-2 focus:ring-blue-500"
					/>
				</div>
				<div class="space-y-2">
					<Label for="name">Name</Label>
					<Input
						id="name"
						name="name"
						placeholder="Role Name"
						required
						class="w-full rounded-lg border border-gray-300 px-4 py-3 transition-all duration-200 focus:border-transparent focus:ring-2 focus:ring-blue-500"
					/>
				</div>
				<div class="space-y-2">
					<Label for="description">Description</Label>
					<Input
						id="description"
						name="description"
						placeholder="Short description"
						class="w-full rounded-lg border border-gray-300 px-4 py-3 transition-all duration-200 focus:border-transparent focus:ring-2 focus:ring-blue-500"
					/>
				</div>
				<div class="flex items-center gap-2">
					<Checkbox
						bind:checked={isAuthorityByMenu}
						id="is_authority_by_menu"
						name="is_authority_by_menu"
						class="data-[state=checked]:ring-primary/50 size-5 border-2 !bg-white shadow-sm data-[state=checked]:!bg-white data-[state=checked]:!text-black data-[state=checked]:ring-2 dark:!bg-white"
					/>
					<Label for="is_authority_by_menu">Is Authority By Menu</Label>
				</div>

				<!-- Menus selection list -->
				{#if isAuthorityByMenu}
					<div class="space-y-2">
						<Label>Select Menus</Label>
						<div class="border-border rounded-lg border">
							<div class="p-3">
								{#if menusPage.length > 0}
									{#each menusPage as menu}
										<div class="py-1">
											<div class="flex items-center gap-2">
												<Checkbox
													bind:checked={checked[menu.id]}
													bind:indeterminate={indeterminate[menu.id]}
													onCheckedChange={(c: boolean | 'indeterminate') => {
														toggleMenu(menu.id, c === true);
													}}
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
																bind:checked={checked[child.id]}
																bind:indeterminate={indeterminate[child.id]}
																onCheckedChange={(c: boolean | 'indeterminate') => {
																	toggleMenu(child.id, c === true);
																}}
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
																			bind:checked={checked[`${child.id}::action::${action}`]}
																			onCheckedChange={(c: boolean | 'indeterminate') =>
																				toggleMenu(`${child.id}::action::${action}`, c === true)}
																			class="data-[state=checked]:ring-primary/50 size-4 border-2 !bg-white shadow-sm data-[state=checked]:!bg-white data-[state=checked]:!text-black data-[state=checked]:ring-2 dark:!bg-white"
																		/>
																		<span class="text-xs"
																			>{(lang as Record<string, { id: string; en: string }>)[
																				action.trim()
																			]?.id ?? action}</span
																		>
																	</div>
																{/each}
															</div>
														{/if}
													{/each}
												</div>
											{/if}
										</div>
									{/each}
								{:else}
									<div class="text-muted-foreground italic">No menus available.</div>
								{/if}
							</div>
						</div>
					</div>
				{/if}

				<div class="flex items-center justify-start gap-2">
					<a href="/administration/roles">Cancel</a>
					<Button type="button" class="px-6" onclick={handleCreateRole}>Create Role</Button>
				</div>
			</form>
		</div>
	</Card>
{:else}
	<NoPermission />
{/if}
