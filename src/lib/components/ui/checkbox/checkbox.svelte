<script lang="ts">
	import { Checkbox as CheckboxPrimitive } from 'bits-ui';
	import CheckIcon from '@lucide/svelte/icons/check';
	import MinusIcon from '@lucide/svelte/icons/minus';
	import { cn, type WithoutChildrenOrChild } from '$lib/utils.js';

	let {
		ref = $bindable(null),
		checked = $bindable(false),
		indeterminate = $bindable(false),
		hasAttachment = false,
		class: className,
		...restProps
	}: WithoutChildrenOrChild<CheckboxPrimitive.RootProps> & { hasAttachment?: boolean } = $props();
</script>

<CheckboxPrimitive.Root
	bind:ref
	data-slot="checkbox"
	data-attached={hasAttachment}
	class={cn(
		'border-input dark:bg-input/30 data-[state=checked]:bg-primary data-[state=checked]:text-primary-foreground dark:data-[state=checked]:bg-primary data-[state=checked]:border-primary focus-visible:border-ring focus-visible:ring-ring/50 aria-invalid:ring-destructive/20 dark:aria-invalid:ring-destructive/40 aria-invalid:border-destructive shadow-xs group peer flex size-4 shrink-0 items-center justify-center rounded-[4px] border outline-none transition-[background,color,box-shadow,border,transform] duration-200 ease-out focus-visible:ring-[3px] disabled:cursor-not-allowed disabled:opacity-50',
		// subtle hint when attachment present
		'data-[attached=true]:bg-secondary/10 data-[attached=true]:border-secondary data-[attached=true]:ring-secondary/30 data-[attached=true]:ring-1',
		className
	)}
	bind:checked
	bind:indeterminate
	{...restProps}
>
	{#snippet children({ checked, indeterminate })}
		<div
			data-slot="checkbox-indicator"
			class="scale-75 text-current opacity-0 transition-all duration-150 ease-out group-data-[state=checked]:scale-100 group-data-[state=indeterminate]:scale-100 group-data-[state=checked]:opacity-100 group-data-[state=indeterminate]:opacity-100"
		>
			{#if checked}
				<CheckIcon class="size-3.5" />
			{:else if indeterminate}
				<MinusIcon class="size-3.5" />
			{/if}
		</div>
	{/snippet}
</CheckboxPrimitive.Root>
