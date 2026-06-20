<script lang="ts">
  import { goto } from "$app/navigation";
  import { Button } from "$lib/components/ui/button";
  import { Card, CardContent, CardHeader } from "$lib/components/ui/card";
  import { Input } from "$lib/components/ui/input";
  import { Label } from "$lib/components/ui/label";
  import * as Select from "$lib/components/ui/select";
  import Spinner from "$lib/components/ui/spinner/spinner.svelte";
  import type { AdministrativeArea } from "$lib/models/administrative-area/types";
  import type { LocationRequest } from "$lib/models/location/types";
  import ArrowLeftIcon from "@lucide/svelte/icons/arrow-left";
  import { toast } from "svelte-sonner";
  import { getAdministrativeAreas } from "../../../api/administrative-area/helpers";
  import { editLocation } from "../../../api/locations/helpers";

  const { data } = $props();
  const location = $derived(data?.location);
    const administrativeProvinces = $derived(data?.administrativeAreas || []);
  const administrativeParents = $derived(data?.administrativeAreaParents || []);

  let loading = $state(false);

  // Location fields
  let code = $state("");
  let name = $state("");
  // No top-level is_active toggle in create page; align UI

  // Address fields
  let isAreaChanged = $state(false);
  let addressLine = $state("");
  let addressType = $state("");
  let country = $state("");
  let latitude = $state(0);
  let longitude = $state(0);
  let notes = $state("");
  let postalCode = $state("");
  let areaId = $state("");
  let province = $state("");
  let city = $state("");
  let district = $state("");
  let subDistrict = $state("");
  let dynamicAdministrativeCities: AdministrativeArea[] = $state([]);
  let dynamicAdministrativeDistricts: AdministrativeArea[] = $state([]);
  let dynamicAdministrativeSubDistricts: AdministrativeArea[] = $state([]);
  let citiesLoading = $state(false);
  let districtsLoading = $state(false);
  let subDistrictsLoading = $state(false);

  // Area selection fields

  // Initialize form when location data is available
  $effect(() => {
    if (location && administrativeParents.length > 0) {
      code = location.code || "";
      name = location.name || "";

      // Align with create page: no is_active UI
      if (location.address) {
        addressLine = location.address.address_line || "";
        addressType = location.address.address_type || "";
        country = location.address.country || "";
        latitude = location.address.latitude || 0;
        longitude = location.address.longitude || 0;
        notes = location.address.notes || "";
        postalCode = location.address.postal_code || "";
        province = administrativeParents[0].id || "";
        city = administrativeParents[1].id || "";
        district = administrativeParents[2].id || "";
        subDistrict = location.address.area?.id || "";
        areaId = location.address.area?.id || "";
      }
    }
  });

  // Reactive flows for selects (same as create page)
  $effect(() => {
    (async () => {
      if(isAreaChanged){
        city = "";
        district = "";
        subDistrict = "";
        dynamicAdministrativeCities = [];
        citiesLoading = true;
      }
      if (province) {
        const result = await getAdministrativeAreas({ parent_id: province });
        dynamicAdministrativeCities = result?.data || [];
      }
      citiesLoading = false;
    })();
  });

  $effect(() => {
    (async () => {
      if(isAreaChanged){
        district = "";
        subDistrict = "";
        dynamicAdministrativeDistricts = [];
        districtsLoading = true;
      }
      if (city) { 
        const result = await getAdministrativeAreas({ parent_id: city });
        dynamicAdministrativeDistricts = result?.data || [];
      }
      districtsLoading = false;
    })();
  });

  $effect(() => {
    (async () => {
      if(isAreaChanged){
        subDistrict = "";
        dynamicAdministrativeSubDistricts = [];
        subDistrictsLoading = true;
      }
      if (district) {
        const result = await getAdministrativeAreas({ parent_id: district });
        dynamicAdministrativeSubDistricts = result?.data || [];
      }
      subDistrictsLoading = false;
    })();
  });

  $effect(() => {
    if(subDistrict && isAreaChanged){
      areaId = subDistrict;
    }
  });

  const handleToBack = () => {
    goto("/busines-entities/locations");
  };

  const handleSubmit = async (e: Event) => {
    e.preventDefault();
    if (!location?.id) return;

    loading = true;

    const payload: Partial<LocationRequest> = {
      code,
      name,
      address: {
        address_line: addressLine,
        address_type: addressType,
        area_id: areaId,
        postal_code: postalCode,
        country,
        latitude: Number(latitude),
        longitude: Number(longitude),
        notes,
      },
    };

    try {
      await editLocation(location.id, payload);
      toast.success("Location updated successfully");
      window.location.replace("/busines-entities/locations");
    } catch (err) {
      toast.error(String(err));
    } finally {
      loading = false;
    }
  };
</script>

<div class="flex flex-col gap-4">
  <form onsubmit={handleSubmit} class="grid gap-4">
    <Card>
      <CardHeader>
        <div class="flex items-center gap-2">
          <ArrowLeftIcon onclick={handleToBack} class="cursor-pointer" />
          <h2 class="text-lg font-semibold">Edit Location</h2>
        </div>
      </CardHeader>
      <CardContent class="grid gap-4">
        <div class="grid grid-cols-1 gap-4 md:grid-cols-2">
          <div class="grid gap-2">
            <Label for="code">Code</Label>
            <Input
              id="code"
              bind:value={code}
              required
              placeholder="Location Code"
            />
          </div>
          <div class="grid gap-2">
            <Label for="name">Name</Label>
            <Input
              id="name"
              bind:value={name}
              required
              placeholder="Location Name"
            />
          </div>
        </div>
        <div class="grid gap-2">
          <Label for="address_line">Address Line</Label>
          <textarea
            id="address_line"
            class="border-input bg-background ring-offset-background placeholder:text-muted-foreground focus-visible:ring-ring flex min-h-[80px] w-full rounded-md border px-3 py-2 text-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50"
            bind:value={addressLine}
            placeholder="Full Address"
          ></textarea>
        </div>
        <div class="grid grid-cols-1 gap-4 md:grid-cols-2">
          <div class="grid gap-2">
            <Label for="address_type">Address Type</Label>
            <Input
              id="address_type"
              bind:value={addressType}
              placeholder="e.g. Office, Warehouse"
            />
          </div>

          <div class="grid gap-2">
            <Label for="country">Country</Label>
            <Input id="country" bind:value={country} placeholder="Country" />
          </div>
          <div class="grid gap-2">
            <Label for="province">Province</Label>
            <Select.Root type="single" bind:value={province}>
              <Select.Trigger class="w-full">
                {#if province}
                  {administrativeProvinces.find((area) => area.id === province)
                    ?.name ?? ""}
                {:else}
                  Select Province
                {/if}
              </Select.Trigger>
              <Select.Content>
                {#each administrativeProvinces as area}
                  <Select.Item
                    value={area.id ?? ""}
                    label={area.name ?? ""}
                    onclick={() => {
                      isAreaChanged = true;
                    }}
                    >{area.name}</Select.Item
                  >
                {/each}
              </Select.Content>
            </Select.Root>
          </div>
          <div class="grid gap-2">
            <Label for="city">City</Label>
            <Select.Root
              type="single"
              bind:value={city}
              disabled={!province || citiesLoading}
            >
              <Select.Trigger class="w-full">
                {#if citiesLoading}
                  <span class="flex items-center gap-2"
                    ><Spinner /> Loading...</span
                  >
                {:else if city}
                  {dynamicAdministrativeCities.find((area) => area.id === city)
                    ?.name ?? ""}
                {:else}
                  Select City
                {/if}
              </Select.Trigger>
              <Select.Content>
                {#each dynamicAdministrativeCities as area}
                  <Select.Item 
                    value={area.id ?? ""} 
                    label={area.name ?? ""}
                    onclick={() => {
                      isAreaChanged = true;
                    }}
                    >{area.name}</Select.Item
                  >
                {/each}
              </Select.Content>
            </Select.Root>
          </div>
          <div class="grid gap-2">
            <Label for="district">District</Label>
            <Select.Root
              type="single"
              bind:value={district}
              disabled={!city || districtsLoading}
            >
              <Select.Trigger class="w-full">
                {#if districtsLoading}
                  <span class="flex items-center gap-2"
                    ><Spinner /> Loading...</span
                  >
                {:else if district}
                  {dynamicAdministrativeDistricts.find(
                    (area) => area.id === district
                  )?.name ?? ""}
                {:else}
                  Select District
                {/if}
              </Select.Trigger>
              <Select.Content>
                {#each dynamicAdministrativeDistricts as area}
                  <Select.Item
                    value={area.id ?? ""}
                    label={area.name ?? ""}
                    onclick={() => {
                      isAreaChanged = true;
                    }}
                    >{area.name}</Select.Item
                  >
                {/each}
              </Select.Content>
            </Select.Root>
          </div>
          <div class="grid gap-2">
            <Label for="subDistrict">Sub District</Label>
            <Select.Root
              type="single"
              bind:value={subDistrict}
              disabled={!district || subDistrictsLoading}
            >
              <Select.Trigger class="w-full">
                {#if subDistrictsLoading}
                  <span class="flex items-center gap-2"
                    ><Spinner /> Loading...</span
                  >
                {:else if subDistrict}
                  {dynamicAdministrativeSubDistricts.find(
                    (area) => area.id === subDistrict
                  )?.name ?? ""}
                {:else}
                  Select Sub District
                {/if}
              </Select.Trigger>
              <Select.Content>
                {#each dynamicAdministrativeSubDistricts as area}
                  <Select.Item
                    value={area.id ?? ""}
                    label={area.name ?? ""}
                    onclick={() => {
                      isAreaChanged = true;
                    }}
                    >{area.name}</Select.Item
                  >
                {/each}
              </Select.Content>
            </Select.Root>
          </div>
          <div class="grid gap-2">
            <Label for="address_postal_code">Postal Code</Label>
            <Input
              id="address_postal_code"
              bind:value={postalCode}
              placeholder="Postal Code"
            />
          </div>
        </div>
        <div class="grid grid-cols-1 gap-4 md:grid-cols-2">
          <div class="grid gap-2">
            <Label for="latitude">Latitude</Label>
            <Input
              type="number"
              step="any"
              id="latitude"
              bind:value={latitude}
            />
          </div>
          <div class="grid gap-2">
            <Label for="longitude">Longitude</Label>
            <Input
              type="number"
              step="any"
              id="longitude"
              bind:value={longitude}
            />
          </div>
        </div>
        <div class="grid gap-2">
          <Label for="notes">Notes</Label>
          <Input id="notes" bind:value={notes} placeholder="Additional notes" />
        </div>
      </CardContent>
    </Card>

    <div class="flex justify-end gap-2">
      <Button variant="outline" href="/busines-entities/locations">Cancel</Button
      >
      <Button type="submit" disabled={loading}>
        {loading ? "Creating..." : "Edit Location"}
      </Button>
    </div>
  </form>
</div>
