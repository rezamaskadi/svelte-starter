<script lang="ts">
	import { goto } from '$app/navigation';
	import { page } from '$app/state';
	import NoPermission from '$lib/components/no-permission.svelte';
	import { Card } from '$lib/components/ui/card';
	import { Input } from '$lib/components/ui/input';
	import { Label } from '$lib/components/ui/label';
	import * as Select from '$lib/components/ui/select';
	import { SERVICE_TYPE } from '$lib/constants';
	import type { User } from '$lib/models/types';
	import { getStringMultiSelect, getUserActionPage } from '$lib/utils';
	import ArrowLeftIcon from '@lucide/svelte/icons/arrow-left';

	const { data } = $props();
	const user = $derived(data?.user as User);
	const path = page.url.pathname.replace('/detail', '');
	const dataUserMenus = $derived(data?.userMenus ?? []);
	const { isCanRead } = $derived(getUserActionPage(path, dataUserMenus));

	let selectedRoles = $derived(user?.roles?.map((role) => role.name) ?? []);

	const triggerContent = $derived(
		selectedRoles.length > 0 ? getStringMultiSelect(selectedRoles) : '—'
	);

	const imageUrl = $derived(user?.image_id ? `/api/images?id=${user.image_id}` : null);

	const handleToBack = () => {
		goto('/administration/users');
	};
</script>

{#if isCanRead}
	<Card class="bg-card/95 w-full self-start backdrop-blur-sm">
		<div class="px-6">
			<div class="flex items-center gap-2">
				<ArrowLeftIcon onclick={() => handleToBack()} />
				<h2>User Details</h2>
			</div>
		</div>
		<div class="px-6">
			<form class="space-y-6">
				<div class="space-y-2">
					<Label for="name">Name</Label>
					<Input
						id="name"
						name="name"
						placeholder="Full name"
						disabled
						value={user?.name ?? ''}
						class="w-full rounded-lg border border-gray-300 px-4 py-3"
					/>
				</div>
				<div class="space-y-2">
					<Label for="username">Username</Label>
					<Input
						id="username"
						name="username"
						placeholder="Username"
						disabled
						value={user?.username ?? ''}
						class="w-full rounded-lg border border-gray-300 px-4 py-3"
					/>
				</div>
				<div class="space-y-2">
					<Label for="email">Email</Label>
					<Input
						id="email"
						name="email"
						type="email"
						placeholder="user@example.com"
						disabled
						value={user?.email ?? ''}
						class="w-full rounded-lg border border-gray-300 px-4 py-3"
					/>
				</div>
				<div class="space-y-2">
					<Label for="password">Password</Label>
					<Input
						id="password"
						name="password"
						type="password"
						placeholder="••••••••"
						disabled
						class="w-full rounded-lg border border-gray-300 px-4 py-3"
					/>
				</div>

				{#if SERVICE_TYPE !== "BFM"}
					<div class="space-y-2">
						<Label for="roles">Roles</Label>
						<Select.Root type="multiple">
							<Select.Trigger class="w-full truncate" disabled>
								{triggerContent}
							</Select.Trigger>
							<!-- Not rendering Select.Content to keep it non-interactive -->
						</Select.Root>
						<p class="text-muted-foreground text-xs">Comma-separated list of role ids.</p>
					</div>
				{/if}

				<div class="space-y-2">
					<Label>Image</Label>
					{#if imageUrl}
						<div class="flex w-full items-center">
							<img src={imageUrl} alt="user" class="h-30 w-30 mt-2 rounded border object-cover" />
						</div>
					{:else}
						<div class="text-muted-foreground text-sm">—</div>
					{/if}
				</div>
			</form>
		</div>
	</Card>
{:else}
	<NoPermission />
{/if}
