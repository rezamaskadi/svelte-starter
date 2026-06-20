<script lang="ts">
  import Button from "$lib/components/ui/button/button.svelte";
  import { Spinner } from "$lib/components/ui/spinner";
  import ChevronLeftIcon from "@lucide/svelte/icons/chevron-left";
  import ChevronRightIcon from "@lucide/svelte/icons/chevron-right";
  import type { Snippet } from "svelte";

  type Props = {
    className?: string;
    loading?: boolean;
    disablePrev?: boolean;
    disableNext?: boolean;
    showSpinner?: boolean;
    summary?: Snippet;
    onPrev: () => void;
    onNext: () => void;
  };

  let {
    className = "",
    loading = false,
    disablePrev = false,
    disableNext = false,
    showSpinner = true,
    summary,
    onPrev,
    onNext,
  }: Props = $props();

  const hasSummary = $derived(Boolean(summary));
  const containerClass = $derived(() => {
    const base = hasSummary
      ? "flex items-center justify-between"
      : "flex items-center justify-end";
    return `${base} ${className}`.trim();
  });
</script>

<div class={containerClass()}>
  {#if hasSummary}
    <div class="text-muted-foreground text-sm">
      {@render summary?.()}
    </div>
  {/if}

  <div class="flex items-center gap-2">
    <Button
      variant="outline"
      size="sm"
      onclick={() => onPrev()}
      disabled={loading || disablePrev}
    >
      {#if showSpinner && loading}
        <Spinner class="h-4 w-4" />
      {:else}
        <ChevronLeftIcon class="h-4 w-4" />
        Previous
      {/if}
    </Button>

    <Button
      variant="outline"
      size="sm"
      onclick={() => onNext()}
      disabled={loading || disableNext}
    >
      {#if showSpinner && loading}
        <Spinner class="h-4 w-4" />
      {:else}
        Next
        <ChevronRightIcon class="h-4 w-4" />
      {/if}
    </Button>
  </div>
</div>
