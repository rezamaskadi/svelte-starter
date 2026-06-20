<script lang="ts">
	import { goto } from '$app/navigation';
	import { Button } from '$lib/components/ui/button';
	import { Card } from '$lib/components/ui/card';
	import { Checkbox } from '$lib/components/ui/checkbox';
	import { Input } from '$lib/components/ui/input';
	import { Label } from '$lib/components/ui/label';
	import { lang } from '$lib/lang';
	import type { RoleMenuRequest, RoleRequest, UserMenu } from '$lib/models/types';
	import type { Content } from '$lib/server/role/roles';
	import ArrowLeftIcon from '@lucide/svelte/icons/arrow-left';
	import { toast } from 'svelte-sonner';
	import { updateRole } from '../../../api/roles/helpers';

	const { data } = $props();

	let formEl: HTMLFormElement | null = $state(null);
	let runOnce = $state(false);
	let checked: Record<string, boolean> = $state({});
	let indeterminate: Record<string, boolean> = $state({});
	let parentById: Record<string, string | null> = $state({});
	let childrenById: Record<string, string[]> = $state({});

	let code = $state('');
	let name = $state('');
	let description = $state('');
	let isAuthorityByMenu = $state(false);

	const roleMenus = $derived((data?.roleMenus ?? ({} as unknown)) as Content);
	const roleMenuItem = $derived((roleMenus?.menus ?? []) as UserMenu[]);
	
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
			checked[nodeId] = false; // treat mixed as checked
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
		code = roleMenus?.code || '';
		name = roleMenus?.name || '';
		description = roleMenus?.description || '';
		isAuthorityByMenu = roleMenus?.is_authority_by_menu || false;
		if (roleMenuItem?.length) {
			buildIndexes();
			for (const id in parentById) computeNodeState(id);
		}
		runOnce = true;
	});

	function toggleMenu(id: string, c: boolean) {
		setCheckedDeep(id, c);
		updateAncestorState(id);
	}

	function buildRoleMenuNode(menu: UserMenu): RoleMenuRequest {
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
			is_selected: isSelected,
			selected_actions: isSelected ? selectedActions ? selectedActions : "VIEW" : '',
			children: childNodes,
		};
	}

	function getSelectedRoleMenus(): RoleMenuRequest[] {
		return roleMenuItem
			.map((root) => buildRoleMenuNode(root))
			.filter(
				(n) =>
					n.is_selected || (n.children || []).length > 0 || (n.selected_actions || '').length > 0
			);
	}

	const handleToBack = () => goto('/administration/roles');

	const handleUpdateRole = async () => {
		if (!formEl) return;
		const formData = new FormData(formEl);
		const codeVal = String(formData.get('code') || code || '').trim();
		const nameVal = String(formData.get('name') || name || '').trim();
		const descriptionVal = String(formData.get('description') || description || '').trim();
		const isAuthByMenu = Boolean(isAuthorityByMenu);

		if (!codeVal || !nameVal || !descriptionVal) {
			toast.error('Code, Name, and Description are required');
			return;
		}

		const menusPayload = isAuthByMenu ? getSelectedRoleMenus() : [];
		const payload: RoleRequest = {
			code: codeVal,
			name: nameVal,
			description: descriptionVal,
			is_authority_by_menu: isAuthByMenu,
			menus: menusPayload
		};

		try {
			const res = await updateRole(roleMenus.id, payload);
			if (res?.error) {
				toast.error(res?.message ?? 'Failed to update role');
				return;
			}
			toast.success('Role updated successfully');
			// wait for toast to be shown
			setTimeout(() => {
				goto('/administration/roles');
			}, 1000);
		} catch (err) {
			toast.error(String(err));
		}
	};
</script>

<Card>
	<div class="px-6">
		<div class="flex items-center gap-2">
			<ArrowLeftIcon onclick={handleToBack} />
			<h2>Edit Role</h2>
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
					value={code}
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
					value={name}
					class="w-full rounded-lg border border-gray-300 px-4 py-3 transition-all duration-200 focus:border-transparent focus:ring-2 focus:ring-blue-500"
				/>
			</div>
			<div class="space-y-2">
				<Label for="description">Description</Label>
				<Input
					id="description"
					name="description"
					placeholder="Short description"
					value={description}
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

			{#if isAuthorityByMenu}
				<div class="space-y-2">
					<Label>Select Menus</Label>
					<div class="border-border rounded-lg border">
						<div class="p-3">
							{#if roleMenuItem.length > 0}
								{#each roleMenuItem as menu}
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
																	<span class="text-xs">
																		{(lang as Record<string, { id: string; en: string }>)[
																			action.trim()
																		]?.id ?? action}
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
							{:else}
								<div class="text-muted-foreground italic">No menus available.</div>
							{/if}
						</div>
					</div>
				</div>
			{/if}

			<div class="flex items-center justify-start gap-2">
				<a href="/administration/roles">Cancel</a>
				<Button type="button" class="px-6" onclick={handleUpdateRole}>Update Role</Button>
			</div>
		</form>
	</div>
</Card>
