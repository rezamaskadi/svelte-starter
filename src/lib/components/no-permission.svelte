<script lang="ts">
	import { Card } from '$lib/components/ui/card';
	import BanIcon from '@lucide/svelte/icons/ban';
</script>

<Card class="p-6">
	<div class="py-12 text-center">
		<BanIcon class="mx-auto mb-4 h-12 w-12" />
		<h2 class="text-lg font-semibold">No Permission</h2>
		<p class="text-muted-foreground mt-2">You don’t have access to this page.</p>
		<div class="mt-4">
			<a href="/" class="text-blue-600 underline">Go to Home</a>
		</div>
	</div>
</Card>
