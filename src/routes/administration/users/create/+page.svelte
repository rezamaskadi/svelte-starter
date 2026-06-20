<script lang="ts">
	import { goto } from '$app/navigation';
	import { page } from '$app/state';
	import NoPermission from '$lib/components/no-permission.svelte';
	import { Button } from '$lib/components/ui/button';
	import { Card } from '$lib/components/ui/card';
	import { Input } from '$lib/components/ui/input';
	import { Label } from '$lib/components/ui/label';
	import * as Select from '$lib/components/ui/select';
	import { SERVICE_TYPE } from '$lib/constants';
	import type { UserRequest } from '$lib/models/types';
	import { getStringMultiSelect, getUserActionPage } from '$lib/utils';
	import ArrowLeftIcon from '@lucide/svelte/icons/arrow-left';
	import { sha256 } from 'js-sha256';
	import { toast } from 'svelte-sonner';
	import { createUser } from '../../../api/users/helpers';

	const { data } = $props();
	const path = page.url.pathname.replace('/create', '');

	let selectedRoles = $state([]);
	let formEl: HTMLFormElement | null = $state(null);
	// Removed passwordInput; we will query the native input from the form

	const dataUserMenus = $derived(data?.userMenus ?? []);
	const { isCanCreate } = $derived(getUserActionPage(path, dataUserMenus));
	// Derived roles and select trigger content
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

	function hashSHA256Hex(text: string): string {
		// Use js-sha256 for broad browser support; avoids WebCrypto subtle.digest issues
		return sha256(text);
	}

	async function handleCreateUser() {
		const form = formEl;
		if (!form) return;
		if (!form.reportValidity()) return;

		const name = (form.querySelector('#name') as HTMLInputElement)?.value?.trim() ?? '';
		const username = (form.querySelector('#username') as HTMLInputElement)?.value?.trim() ?? '';
		const email = (form.querySelector('#email') as HTMLInputElement)?.value?.trim() ?? '';
		const rawPassword = (form.querySelector('#password') as HTMLInputElement)?.value ?? '';
		const password = hashSHA256Hex(rawPassword);

		if (!name || !username || !email || !password) {
			toast.error('Please fill in all required fields.');
			return;
		}

		const roles = selectedRoles.map((role_id) => ({ role_id }));

		const payload: UserRequest = {
			name,
			username,
			email,
			password,
			image_id: '', // keep image id empty
			roles
		};

		try {
			const result = await createUser(payload);
			toast.success(result?.message ?? 'User created successfully');
			// wait for toast to be shown
			setTimeout(() => {
				window.location.href = '/administration/users';
			}, 1000);
		} catch (err) {
			toast.error(`Failed to create user: ${String(err)}`);
		}
	}
</script>

{#if isCanCreate}
	<Card class="bg-card/95 w-full self-start backdrop-blur-sm">
		<div class="flex items-center gap-2 px-6">
			<ArrowLeftIcon onclick={() => handleToBack()} />
			<h2>Create User</h2>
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
						class="w-full rounded-lg border border-gray-300 px-4 py-3 transition-all duration-200 focus:border-transparent focus:ring-2 focus:ring-blue-500"
					/>
				</div>
				<div class="space-y-2">
					<Label for="username">Username</Label>
					<Input
						id="username"
						name="username"
						placeholder="Username"
						required
						class="w-full rounded-lg border border-gray-300 px-4 py-3 transition-all duration-200 focus:border-transparent focus:ring-2 focus:ring-blue-500"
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
						class="w-full rounded-lg border border-gray-300 px-4 py-3 transition-all duration-200 focus:border-transparent focus:ring-2 focus:ring-blue-500"
					/>
				</div>
				<div class="space-y-2">
					<Label for="password">Password</Label>
					<Input
						id="password"
						name="password"
						type="password"
						placeholder="••••••••"
						required
						class="w-full rounded-lg border border-gray-300 px-4 py-3 transition-all duration-200 focus:border-transparent focus:ring-2 focus:ring-blue-500"
					/>
				</div>
				{#if SERVICE_TYPE !== 'BFM'}
					<div class="space-y-2">
						<Label for="roles">Roles</Label>
						<Select.Root type="multiple" name="roles" bind:value={selectedRoles}>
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
						<!-- <Input id="roles" name="roles" placeholder="role_admin,role_user" class="w-full rounded-lg border border-gray-300 px-4 py-3 transition-all duration-200 focus:border-transparent focus:ring-2 focus:ring-blue-500" /> -->
						<p class="text-muted-foreground text-xs">Comma-separated list of role ids.</p>
					</div>
				{/if}

				<div class="flex items-center justify-start gap-2">
					<a href="/administration/users">Cancel</a>
					<Button type="button" class="px-6" onclick={handleCreateUser}>Create User</Button>
				</div>
			</form>
		</div>
	</Card>
{:else}
	<NoPermission />
{/if}
