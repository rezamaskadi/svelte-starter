<script lang="ts">
  import { goto } from "$app/navigation";
  import { page } from "$app/state";
  import { Button } from "$lib/components/ui/button";
  import ChevronLeft from "@lucide/svelte/icons/chevron-left";
  import ChevronRight from "@lucide/svelte/icons/chevron-right";
  import ChevronsLeft from "@lucide/svelte/icons/chevrons-left";
  import ChevronsRight from "@lucide/svelte/icons/chevrons-right";

  let {
    totalPages = 1,
    currentPage = 1,
    siblingCount = 1,
    class: className = ""
  } = $props();

  function range(start: number, end: number) {
    const length = end - start + 1;
    return Array.from({ length }, (_, idx) => idx + start);
  }

  let paginationRange = $derived.by(() => {
    const totalPageNumbers = siblingCount + 5;

    if (totalPages <= totalPageNumbers) {
      return range(1, totalPages);
    }

    const leftSiblingIndex = Math.max(currentPage - siblingCount, 1);
    const rightSiblingIndex = Math.min(currentPage + siblingCount, totalPages);

    const shouldShowLeftDots = leftSiblingIndex > 2;
    const shouldShowRightDots = rightSiblingIndex < totalPages - 2;

    const firstPageIndex = 1;
    const lastPageIndex = totalPages;

    if (!shouldShowLeftDots && shouldShowRightDots) {
      let leftItemCount = 3 + 2 * siblingCount;
      let leftRange = range(1, leftItemCount);
      return [...leftRange, "DOTS", totalPages];
    }

    if (shouldShowLeftDots && !shouldShowRightDots) {
      let rightItemCount = 3 + 2 * siblingCount;
      let rightRange = range(totalPages - rightItemCount + 1, totalPages);
      return [firstPageIndex, "DOTS", ...rightRange];
    }

    if (shouldShowLeftDots && shouldShowRightDots) {
      let middleRange = range(leftSiblingIndex, rightSiblingIndex);
      return [firstPageIndex, "DOTS", ...middleRange, "DOTS", lastPageIndex];
    }
    
    return [];
  });

  function handlePageChange(newPage: number) {
    if (newPage < 1 || newPage > totalPages || newPage === currentPage) return;
    const params = new URLSearchParams(page.url.searchParams);
    params.set("page", newPage.toString());
    goto(`?${params.toString()}`);
  }
</script>

{#if totalPages > 1}
  <div class={`flex items-center justify-end space-x-2 ${className}`}>
    <div class="flex items-center space-x-2">
      <Button
        variant="outline"
        size="icon"
        class="h-8 w-8"
        disabled={currentPage === 1}
        onclick={() => handlePageChange(1)}
      >
        <span class="sr-only">Go to first page</span>
        <ChevronsLeft class="h-4 w-4" />
      </Button>
      <Button
        variant="outline"
        size="icon"
        class="h-8 w-8"
        disabled={currentPage === 1}
        onclick={() => handlePageChange(currentPage - 1)}
      >
        <span class="sr-only">Go to previous page</span>
        <ChevronLeft class="h-4 w-4" />
      </Button>
      
      {#each paginationRange as pageNumber}
        {#if pageNumber === "DOTS"}
          <Button variant="ghost" size="icon" class="h-8 w-8" disabled>
            ...
          </Button>
        {:else}
          <Button
            variant={currentPage === pageNumber ? "default" : "outline"}
            size="icon"
            class="h-8 w-8"
            onclick={() => handlePageChange(pageNumber as number)}
          >
            {pageNumber}
          </Button>
        {/if}
      {/each}

      <Button
        variant="outline"
        size="icon"
        class="h-8 w-8"
        disabled={currentPage === totalPages}
        onclick={() => handlePageChange(currentPage + 1)}
      >
        <span class="sr-only">Go to next page</span>
        <ChevronRight class="h-4 w-4" />
      </Button>
      <Button
        variant="outline"
        size="icon"
        class="h-8 w-8"
        disabled={currentPage === totalPages}
        onclick={() => handlePageChange(totalPages)}
      >
        <span class="sr-only">Go to last page</span>
        <ChevronsRight class="h-4 w-4" />
      </Button>
    </div>
  </div>
{/if}
