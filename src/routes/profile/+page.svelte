<script lang="ts">
	import { goto } from '$app/navigation';
	import { Button } from '$lib/components/ui/button';
	import { Card } from '$lib/components/ui/card';
	import { Input } from '$lib/components/ui/input';
	import { Label } from '$lib/components/ui/label';
	import ArrowLeftIcon from '@lucide/svelte/icons/arrow-left';
	import { toast } from 'svelte-sonner';
	import { uploadImage } from '../api/images/helpers';
	import { editUser } from '../api/users/helpers';

	const { data } = $props();
	const profile = $derived(data?.profile);

	let formEl: HTMLFormElement | null = $state(null);

	const imageUrl = $derived(profile?.image_id ? `/api/images?id=${profile.image_id}` : null);

	let imagePreviewUrl = $state<string | null>(null);
	let uploadedImageId = $state<string | null>(null);
	let uploading = $state<boolean>(false);
	let uploadError = $state<string | null>(null);
	let imageInputRef = $state<HTMLInputElement | null>(null);
	let isDragging = $state<boolean>(false);

	function validateImage(file: File): string | null {
		if (!file.type.startsWith('image/')) return 'Invalid image type; must be image/*';
		if (file.size > 2 * 1024 * 1024) return 'Image size exceeds 2MB limit';
		return null;
	}

	async function onFileSelected(files: FileList | null) {
		const file = files?.[0];
		if (!file) return;
		const err = validateImage(file);
		if (err) {
			uploadError = err;
			toast.error(err);
			return;
		}
		imagePreviewUrl = URL.createObjectURL(file);
		uploading = true;
		uploadError = null;
		try {
			const result = await uploadImage(file);
			if (!result.ok) {
				uploadError = result.error || 'Upload failed';
				toast.error(uploadError);
				return;
			}
			uploadedImageId = result.id ?? null;
			toast.success('Profile image uploaded');
		} catch (e) {
			uploadError = `Upload error: ${String(e)}`;
			toast.error(uploadError);
		} finally {
			uploading = false;
		}
	}

	function handleDrop(e: DragEvent) {
		e.preventDefault();
		isDragging = false;
		onFileSelected(e.dataTransfer?.files ?? null);
	}

	function handleDragOver(e: DragEvent) {
		e.preventDefault();
		isDragging = true;
	}

	function handleDragLeave() {
		isDragging = false;
	}

	function clearImage() {
		if (imagePreviewUrl) URL.revokeObjectURL(imagePreviewUrl);
		imagePreviewUrl = null;
		uploadedImageId = null;
		uploadError = null;
		if (imageInputRef) {
			try {
				imageInputRef.value = '';
			} catch {
				void 0;
			}
		}
	}

	async function hashSHA256Hex(text: string): Promise<string> {
		const data = new TextEncoder().encode(text);
		const digest = await crypto.subtle.digest('SHA-256', data);
		const bytes = new Uint8Array(digest);
		return Array.from(bytes)
			.map((b) => b.toString(16).padStart(2, '0'))
			.join('');
	}

	async function handleUpdateProfile() {
		const form = formEl;
		if (!form) return;
		if (!form.reportValidity()) return;

		const name = (form.querySelector('#name') as HTMLInputElement)?.value?.trim() ?? '';
		const username = (form.querySelector('#username') as HTMLInputElement)?.value?.trim() ?? '';
		const email = (form.querySelector('#email') as HTMLInputElement)?.value?.trim() ?? '';
		const rawPassword = (form.querySelector('#password') as HTMLInputElement)?.value ?? '';
		const password = rawPassword ? await hashSHA256Hex(rawPassword) : undefined;

		const payload: Record<string, unknown> = {
			name,
			username,
			email,
			image_id: uploadedImageId ?? profile?.image_id ?? '',
			...(password ? { password } : {})
		};

		try {
			const result = await editUser(profile?.id ?? '', payload);
			toast.success(result?.message ?? 'Profile updated successfully');
			setTimeout(() => {
				goto('/');
			}, 1000);
		} catch (err) {
			toast.error(`Failed to update profile: ${String(err)}`);
		}
	}

	function handleToBack() {
		goto('/');
	}
</script>

<Card class="bg-card/95 w-full self-start backdrop-blur-sm">
	<div class="flex items-center gap-2 px-6">
		<ArrowLeftIcon onclick={() => handleToBack()} />
		<h2>My Profile</h2>
	</div>
	<div class="px-6">
		<form class="space-y-6" bind:this={formEl}>
			<div class="space-y-2">
				<Label>Profile Image</Label>
				<div
					class="flex min-h-[200px] flex-col items-center justify-center rounded-md border border-dashed p-4 text-center transition-colors"
					ondrop={handleDrop}
					ondragover={handleDragOver}
					ondragleave={handleDragLeave}
					class:!border-ring={isDragging}
					role="button"
					aria-label="Drop image here or choose a file"
					tabindex="0"
				>
					{#if !imagePreviewUrl}
						{#if imageUrl}
							<img src={imageUrl} alt="Profile" class="h-32 w-32 rounded-md border object-cover" />
							<p class="text-muted-foreground mt-2 text-xs">Current profile image</p>
						{:else}
							<p class="text-muted-foreground text-sm">drag & drop file image.</p>
						{/if}
						<div class="mt-2 flex gap-2">
							<Button
								variant="outline"
								size="sm"
								type="button"
								onclick={() => imageInputRef?.click()}
							>
								Choose File
							</Button>
							<input
								class="sr-only"
								type="file"
								accept="image/*"
								bind:this={imageInputRef}
								aria-hidden="true"
								onchange={(e) => onFileSelected((e.currentTarget as HTMLInputElement).files)}
							/>
						</div>
					{/if}
					{#if imagePreviewUrl}
						<div class="mt-4 flex items-center justify-center">
							<img
								src={imagePreviewUrl}
								alt="Preview"
								class="h-32 w-32 rounded-md border object-cover"
							/>
						</div>
						<Button variant="outline" size="sm" class="mt-2" type="button" onclick={clearImage}>
							Cancel
						</Button>
					{/if}
					{#if uploading}
						<p class="text-muted-foreground text-xs">Uploading image…</p>
					{/if}
					{#if uploadError}
						<p class="text-destructive text-xs">{uploadError}</p>
					{/if}
				</div>
			</div>

			<div class="space-y-2">
				<Label for="name">Name</Label>
				<Input
					id="name"
					name="name"
					placeholder="Full name"
					required
					value={profile?.name ?? ''}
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
					value={profile?.username ?? ''}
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
					value={profile?.email ?? ''}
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

			<div class="flex items-center justify-start gap-2">
				<a href="/">Cancel</a>
				<Button type="button" class="px-6" onclick={handleUpdateProfile}>Update Profile</Button>
			</div>
		</form>
	</div>
</Card>
