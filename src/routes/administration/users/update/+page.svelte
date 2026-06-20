<script lang="ts">
	import { goto } from '$app/navigation';
	import { Button } from '$lib/components/ui/button';
	import { Card } from '$lib/components/ui/card';
	import { Input } from '$lib/components/ui/input';
	import { Label } from '$lib/components/ui/label';
	import * as Select from '$lib/components/ui/select';
	import { SERVICE_TYPE } from '$lib/constants';
	import type { UserRequest } from '$lib/models/types';
	import { getStringMultiSelect } from '$lib/utils';
	import ArrowLeftIcon from '@lucide/svelte/icons/arrow-left';
	import { toast } from 'svelte-sonner';
	import { editUser } from '../../../api/users/helpers';

	const { data } = $props();

	let selectedRoles = $state<string[]>([]);
	let formEl: HTMLFormElement | null = $state(null);

	const user = $derived(data?.user);
	const rolesLookup = $derived(data?.rolesLookup || []);

	const triggerContent = $derived(
		selectedRoles.length > 0
			? getStringMultiSelect(
					selectedRoles.map((v) => rolesLookup.find((f) => f.id === v)?.name || '')
				)
			: 'Select roles'
	);

	const handleToBack = () => {
		goto('/administration/users');
	};

	async function hashSHA256Hex(text: string): Promise<string> {
		const data = new TextEncoder().encode(text);
		const digest = await crypto.subtle.digest('SHA-256', data);
		const bytes = new Uint8Array(digest);
		return Array.from(bytes)
			.map((b) => b.toString(16).padStart(2, '0'))
			.join('');
	}

	async function handleUpdateUser() {
		const form = formEl;
		if (!form) return;
		if (!form.reportValidity()) return;

		const name = (form.querySelector('#name') as HTMLInputElement)?.value?.trim() ?? '';
		const username = (form.querySelector('#username') as HTMLInputElement)?.value?.trim() ?? '';
		const email = (form.querySelector('#email') as HTMLInputElement)?.value?.trim() ?? '';
		const rawPassword = (form.querySelector('#password') as HTMLInputElement)?.value ?? '';
		const password = rawPassword ? await hashSHA256Hex(rawPassword) : undefined;

		const roles = selectedRoles.map((role_id) => ({ role_id }));

		if (!name || !username || !email) {
			toast.error('Please fill in all required fields.');
			return;
		}
		
		const payload: Partial<UserRequest> = {
			name,
			username,
			email,
			image_id: '',
			roles,
			...(password ? { password } : {})
		};

		try {
			const result = await editUser(user?.id ?? '', payload);
			toast.success(result?.message ?? 'User updated successfully');
			// wait for toast to be shown
			setTimeout(() => {
				window.location.href = '/administration/users';
			}, 1000);
		} catch (err) {
			toast.error(`Failed to update user: ${String(err)}`);
		}
	}

	$effect(() => {
		selectedRoles = user?.roles?.map((r) => r.role_id) ?? [];
	});
</script>

<Card class="bg-card/95 w-full self-start backdrop-blur-sm">
	<div class="flex items-center gap-2 px-6">
		<ArrowLeftIcon onclick={() => handleToBack()} />
		<h2>Edit User</h2>
	</div>
	<div class="px-6">
		<form class="space-y-6" bind:this={formEl}>
			<div class="space-y-2">
				<Label for="name">Name</Label>
				<Input
					id="name"
					name="name"
					placeholder="Full name"
					required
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
					required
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
					required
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
					class="w-full rounded-lg border border-gray-300 px-4 py-3"
				/>
				<p class="text-muted-foreground text-xs">Leave blank to keep current password.</p>
			</div>

			{#if SERVICE_TYPE !== 'BFM'}
				<div class="space-y-2">
					<Label for="roles">Roles</Label>
					<Select.Root type="multiple" bind:value={selectedRoles}>
						<Select.Trigger class="w-full truncate">
							{triggerContent}
						</Select.Trigger>
						<Select.Content>
							<Select.Group>
								{#each rolesLookup as role (role.id)}
									<Select.Item value={role.id} label={role.name}>
										{role.name}
									</Select.Item>
								{/each}
							</Select.Group>
						</Select.Content>
					</Select.Root>
					<p class="text-muted-foreground text-xs">Comma-separated list of role ids.</p>
				</div>
			{/if}
			<div class="flex items-center justify-start gap-2">
				<a href="/administration/users">Cancel</a>
				<Button type="button" class="px-6" onclick={handleUpdateUser}>Update User</Button>
			</div>
		</form>
	</div>
</Card>
