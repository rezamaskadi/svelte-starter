<script lang="ts">
	import { page } from '$app/state';
	import * as Breadcrumb from '$lib/components/ui/breadcrumb';
	import getPathSegments from '$lib/hooks/get-url-content.svelte';
	import SlashIcon from '@lucide/svelte/icons/slash';

	const segments = getPathSegments(page.url.pathname);
	const level1 = segments[0];
	const level2 = segments[1];
	const level3 = segments[2];
</script>

<Breadcrumb.Root>
	<Breadcrumb.List>
		<Breadcrumb.Item>
			<Breadcrumb.Link>{level1}</Breadcrumb.Link>
		</Breadcrumb.Item>
		{#if level2}
			<Breadcrumb.Separator>
				<SlashIcon />
			</Breadcrumb.Separator>
			<Breadcrumb.Item>
				<Breadcrumb.Link>{level2}</Breadcrumb.Link>
			</Breadcrumb.Item>
		{/if}
		{#if level3}
			<Breadcrumb.Separator>
				<SlashIcon />
			</Breadcrumb.Separator>
			<Breadcrumb.Item>
				<Breadcrumb.Page>{level3}</Breadcrumb.Page>
			</Breadcrumb.Item>
		{/if}
	</Breadcrumb.List>
</Breadcrumb.Root>
