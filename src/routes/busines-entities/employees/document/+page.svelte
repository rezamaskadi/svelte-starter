<script lang="ts">
  import { Button } from "$lib/components/ui/button";
  import * as Card from "$lib/components/ui/card";
  import { Input } from "$lib/components/ui/input";
  import { Label } from "$lib/components/ui/label";
  import { Spinner } from "$lib/components/ui/spinner";
  import { toast } from "svelte-sonner";
  import { uploadImage } from "../../../api/images-minio/helpers";

  let files: FileList | undefined = $state(undefined);
  let uploading = $state(false);
  let uploadResult: { id?: string; url?: string; error?: string } | null = $state(null);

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

<div class="container mx-auto py-10 max-w-2xl">
  <Card.Root>
    <Card.Header>
      <Card.Title>Upload Document</Card.Title>
      <Card.Description>
        Select a document to upload to MinIO.
      </Card.Description>
    </Card.Header>
    <Card.Content class="space-y-4">
      <div class="grid w-full items-center gap-1.5">
        <Label for="document">Document</Label>
        <Input
          id="document"
          type="file"
          bind:files
          disabled={uploading}
        />
      </div>

      {#if uploadResult}
        {#if uploadResult.error}
          <div class="p-3 bg-destructive/10 text-destructive rounded-md text-sm">
            {uploadResult.error}
          </div>
        {:else if uploadResult.url}
          <div class="p-3 bg-muted rounded-md text-sm space-y-2">
            <p class="font-medium text-primary">Upload successful!</p>
            <p class="truncate text-xs text-muted-foreground">ID: {uploadResult.id}</p>
            <div class="flex gap-2 mt-2">
              <a 
                href={uploadResult.url} 
                target="_blank" 
                rel="noopener noreferrer"
                class="text-xs text-blue-500 hover:underline"
              >
                View Uploaded File
              </a>
            </div>
          </div>
        {/if}
      {/if}
    </Card.Content>
    <Card.Footer>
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
    </Card.Footer>
  </Card.Root>
</div>
