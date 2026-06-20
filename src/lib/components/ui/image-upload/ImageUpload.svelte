<script lang="ts">
  import { Button } from "$lib/components/ui/button";
  import { Input } from "$lib/components/ui/input";
  import { Label } from "$lib/components/ui/label";
  import { Spinner } from "$lib/components/ui/spinner";
  import { onMount } from "svelte";
  import { toast } from "svelte-sonner";
  import { uploadImage } from "../../../../routes/api/images-minio/helpers";

  let {
    document_id = "",
    onUpload,
  }: {
    document_id?: string;
    onUpload: (id: string) => void;
  } = $props();

  let files: FileList | undefined = $state(undefined);
  let uploading = $state(false);
  let uploadResult: { id?: string; url?: string; error?: string } | null =
    $state(null);
  let imageUrl = $state("");

  onMount(() => {
    if (document_id) {
      imageUrl = `/api/images-minio?id=${document_id}`;
    }
  });

  async function handleUpload() {
    if (!files || files.length === 0) {
      toast.error("Please select a file first");
      return;
    }

    const file = files[0];
    uploading = true;
    uploadResult = null;

    try {
      const result = await uploadImage(file);
      if (result.ok) {
        uploadResult = { id: result.id, url: result.url };
        toast.success("Document uploaded successfully");
        if (result.id) {
          onUpload(result.id);
          imageUrl = `/api/images-minio?id=${result.id}`;
        }
      } else {
        uploadResult = { error: result.error };
        toast.error(`Upload failed: ${result.error}`);
      }
    } catch (err) {
      uploadResult = { error: String(err) };
      toast.error(`An unexpected error occurred: ${String(err)}`);
    } finally {
      uploading = false;
    }
  }
</script>

<div class="space-y-4">
  <div class="grid w-full items-center gap-1.5">
    <Label for="document">Document</Label>
    <Input id="document" type="file" bind:files disabled={uploading} />
  </div>

  {#if uploading}
    <div class="flex items-center gap-2">
      <Spinner class="h-4 w-4 animate-spin" />
      <span>Uploading...</span>
    </div>
  {/if}

  {#if uploadResult}
    {#if uploadResult.error}
      <div class="p-3 bg-destructive/10 text-destructive rounded-md text-sm">
        {uploadResult.error}
      </div>
    {/if}
  {/if}

  {#if imageUrl}
    <div class="mt-4">
      <img
        src={imageUrl}
        alt="Uploaded Document"
        class="max-w-full h-auto rounded-md border"
      />
    </div>
  {/if}

  <Button
    onclick={handleUpload}
    disabled={uploading || !files || files.length === 0}
    class="w-full"
  >
    {#if uploading}
      <Spinner class="mr-2 h-4 w-4 animate-spin" />
      Uploading...
    {:else}
      Upload Document
    {/if}
  </Button>
</div>
