<script lang="ts">
  import { goto } from "$app/navigation";
  import { page } from "$app/state";
  import { Button } from "$lib/components/ui/button";
  import { Card, CardContent, CardHeader } from "$lib/components/ui/card";
  import { Checkbox } from "$lib/components/ui/checkbox";
  import ImageUpload from "$lib/components/ui/image-upload/ImageUpload.svelte";
  import { Input } from "$lib/components/ui/input";
  import { Label } from "$lib/components/ui/label";
  import * as Select from "$lib/components/ui/select";
  import Spinner from "$lib/components/ui/spinner/spinner.svelte";
  import type { AdministrativeArea } from "$lib/models/administrative-area/types";
  import type { Education, Employee as EmployeePage, EmployeeRequest } from "$lib/models/employee/types";
  import type { Job } from "$lib/models/job/types";
  import type { Location } from "$lib/models/location/types";
  import type { Organization } from "$lib/models/organization/types";
  import type { User } from "$lib/models/types";
  import ArrowLeftIcon from "@lucide/svelte/icons/arrow-left";
  import PlusIcon from "@lucide/svelte/icons/plus";
  import Trash2Icon from "@lucide/svelte/icons/trash-2";
  import { toast } from "svelte-sonner";
  import { getAdministrativeAreas } from "../../../api/administrative-area/helpers";
  import { createEmployee, editEmployee } from "../../../api/employees/helpers";

  type EmployeeItem = EmployeePage["contents"][number];

  const type = page.url.searchParams.get("type") || "";
  const isNewUser = type === "user";
  const isEmployee = type === "employee";

  const { data } = $props();
  
  const employee = $derived((data?.employee ?? null) as EmployeeItem | User);
  const jobsLookup = $derived((data?.jobsLookup ?? []) as Job[]);
  const organizationsLookup = $derived(
    (data?.organizationsLookup ?? []) as Organization[],
  );
  const locationsLookup = $derived(
    (data?.locationsLookup ?? []) as Location[],
  );
  const managersLookup = $derived(
    (data?.managersLookup ?? []) as EmployeeItem[],
  );
  const administrativeProvinces = $derived(
    (data?.administrativeAreas ?? []) as AdministrativeArea[],
  );
  const mainAddressParents = $derived((data?.mainAddressParents ?? []) as AdministrativeArea[]);
  const domicileAddressParents = $derived((data?.domicileAddressParents ?? []) as AdministrativeArea[]);

  let loading = $state(false);
  let sameAsMain = $state(false);

  let employeeNo = $state("");
  let fullName = $state("");
  let jobId = $state("");
  let organizationId = $state("");
  let locationId = $state("");
  let nik = $state("");
  let nkk = $state("");
  let gender = $state("");
  let placeOfBirth = $state("");
  let dateOfBirth = $state("");
  let bloodType = $state("");
  let motherName = $state("");
  let religion = $state("");
  let maritalStatus = $state("");
  let numberOfChild = $state("");
  let mobileNo = $state("");
  let npwp = $state("");
  let bpjs = $state("");
  
  // Main Address
  let mainStreet = $state("");
  let mainProvince = $state("");
  let mainCity = $state("");
  let mainDistrict = $state("");
  let mainSubDistrict = $state("");
  let mainPostalCode = $state("");
  let mainCountry = $state("");

  // Domicile Address
  let domStreet = $state("");
  let domProvince = $state("");
  let domCity = $state("");
  let domDistrict = $state("");
  let domSubDistrict = $state("");
  let domPostalCode = $state("");
  let domCountry = $state("");

  let emergencyName = $state("");
  let emergencyRelationship = $state("");
  let emergencyPhone = $state("");
  let employmentStatus = $state("");
  let dateOfHire = $state("");
  let dateOfTermination = $state("");
  let dateOfPermanent = $state("");
  let grade = $state("");
  let managerId = $state("");
  let educations = $state<Education[]>([]);

  // Administrative Area Dynamic Lists & Loading
  let dynamicMainCities: AdministrativeArea[] = $state([]);
  let dynamicMainDistricts: AdministrativeArea[] = $state([]);
  let dynamicMainSubDistricts: AdministrativeArea[] = $state([]);
  let mainCitiesLoading = $state(false);
  let mainDistrictsLoading = $state(false);
  let mainSubDistrictsLoading = $state(false);

  let dynamicDomCities: AdministrativeArea[] = $state([]);
  let dynamicDomDistricts: AdministrativeArea[] = $state([]);
  let dynamicDomSubDistricts: AdministrativeArea[] = $state([]);
  let domCitiesLoading = $state(false);
  let domDistrictsLoading = $state(false);
  let domSubDistrictsLoading = $state(false);

  const jobTriggerContent = $derived(
    jobsLookup.find((j) => j.id === jobId)?.title ?? "Select job",
  );

  const organizationTriggerContent = $derived(
    organizationsLookup.find((o) => o.id === organizationId)?.name ??
      "Select organization",
  );

  const locationTriggerContent = $derived(
    locationsLookup.find((l) => l.id === locationId)?.name ?? "Select location",
  );

  const managerTriggerContent = $derived(
    managersLookup.find((m) => m.id === managerId)?.name ?? "Select manager",
  );

  // Initialize form data
  $effect(() => {
    if (!employee) return;
    if(isNewUser) {
      fullName = employee.name ?? "";
      return;
    }
    employeeNo = employee.employee_no ?? "";
    fullName = employee.name ?? "";
    jobId = employee.job?.id ?? "";
    organizationId = typeof employee.organization === 'object' && employee.organization !== null ? employee.organization.id ?? "" : "";
    locationId = typeof employee.location === 'object' && employee.location !== null ? employee.location.id ?? "" : "";
    nik = employee.nik ?? "";
    nkk = employee.nkk ?? "";
    gender = employee.gender ?? "";
    placeOfBirth = employee.place_of_birth ?? "";
    dateOfBirth = employee.date_of_birth ?? "";
    bloodType = employee.blood_type ?? "";
    motherName = employee.mother_name ?? "";
    religion = employee.religion ?? "";
    maritalStatus = employee.marital_status ?? "";
    numberOfChild = typeof employee.number_of_child === 'number' ? employee.number_of_child.toString() : "";
    mobileNo = employee.mobile_no ?? "";
    npwp = employee.npwp ?? "";
    bpjs = employee.bpjs ?? "";
    
    // Main Address Init
    mainStreet = typeof employee.address === 'object' && employee.address !== null ? employee.address.address_line ?? "" : "";
    mainPostalCode = typeof employee.address === 'object' && employee.address !== null ? employee.address.postal_code ?? "" : "";
    mainCountry = typeof employee.address === 'object' && employee.address !== null ? employee.address.country ?? "" : "";
    
    if (mainAddressParents.length > 0) {
      mainProvince = mainAddressParents[0]?.id ?? "";
      mainCity = mainAddressParents[1]?.id ?? "";
      mainDistrict = mainAddressParents[2]?.id ?? "";
      mainSubDistrict = typeof employee.address === 'object' && employee.address !== null ? employee.address.area?.id ?? "" : "";
    }

    // Domicile Address Init

    domStreet = typeof employee.domicile === 'object' && employee.domicile !== null ? employee.domicile.address_line ?? "" : "";
    domPostalCode = typeof employee.domicile === 'object' && employee.domicile !== null ? employee.domicile.postal_code ?? "" : "";
    domCountry = typeof employee.domicile === 'object' && employee.domicile !== null ? employee.domicile.country ?? "" : "";
    
    if (domicileAddressParents.length > 0) {
      domProvince = domicileAddressParents[0]?.id ?? "";
      domCity = domicileAddressParents[1]?.id ?? "";
      domDistrict = domicileAddressParents[2]?.id ?? "";
      domSubDistrict = typeof employee.domicile === 'object' && employee.domicile !== null ? employee.domicile.area?.id ?? "" : "";
    }

    emergencyName = employee.emergency_name ?? "";
    emergencyRelationship = employee.emergency_relationship ?? "";
    emergencyPhone = employee.emergency_phone ?? "";
    employmentStatus = employee.employment_status ?? "";
    dateOfHire = employee.date_of_hire ?? "";
    dateOfTermination = employee.date_of_termination ?? "";
    dateOfPermanent = employee.date_of_permanent ?? "";
    grade = employee.grade ?? "";
    managerId = employee.manager_id ?? "";
    educations = (employee as EmployeeItem).employee_educations ?? [];
  });

  const addEducation = () => {
    educations = [
      ...educations,
      {
        parent_id: "",
        education_level: "",
        major: "",
        institution_name: "",
        institution_location: "",
        started_date: "",
        ended_date: "",
        graduation_year: 0,
        gpa: 0,
        certificate_no: "",
        document_id: "",
      },
    ];
  };

  const removeEducation = (index: number) => {
    educations = educations.filter((_, i) => i !== index);
  };

  // Main Address Effects
  $effect(() => {
    (async () => {
      if (mainProvince) {
        mainCitiesLoading = true;
        const result = await getAdministrativeAreas({ parent_id: mainProvince });
        dynamicMainCities = result?.data || [];
        mainCitiesLoading = false;
        
        if (!dynamicMainCities.find(c => c.id === mainCity)) {
           mainCity = "";
           mainDistrict = "";
           mainSubDistrict = "";
        }
      } else {
        dynamicMainCities = [];
        mainCity = "";
      }
    })();
  });

  $effect(() => {
    (async () => {
      if (mainCity) {
        mainDistrictsLoading = true;
        const result = await getAdministrativeAreas({ parent_id: mainCity });
        dynamicMainDistricts = result?.data || [];
        mainDistrictsLoading = false;
        
        if (!dynamicMainDistricts.find(d => d.id === mainDistrict)) {
           mainDistrict = "";
           mainSubDistrict = "";
        }
      } else {
        dynamicMainDistricts = [];
        mainDistrict = "";
      }
    })();
  });

  $effect(() => {
    (async () => {
      if (mainDistrict) {
        mainSubDistrictsLoading = true;
        const result = await getAdministrativeAreas({ parent_id: mainDistrict });
        dynamicMainSubDistricts = result?.data || [];
        mainSubDistrictsLoading = false;
        
        if (!dynamicMainSubDistricts.find(s => s.id === mainSubDistrict)) {
           mainSubDistrict = "";
        }
      } else {
        dynamicMainSubDistricts = [];
        mainSubDistrict = "";
      }
    })();
  });

  // Domicile Address Effects & Sync
  $effect(() => {
    if (sameAsMain) {
      domStreet = mainStreet;
      domPostalCode = mainPostalCode;
      domCountry = mainCountry;
      domProvince = mainProvince;
    }
  });

  $effect(() => {
    (async () => {
      if (domProvince) {
        domCitiesLoading = true;
        const result = await getAdministrativeAreas({ parent_id: domProvince });
        dynamicDomCities = result?.data || [];
        domCitiesLoading = false;
        
        if (sameAsMain && mainCity && dynamicDomCities.some(c => c.id === mainCity)) {
           domCity = mainCity;
        } else if (!dynamicDomCities.find(c => c.id === domCity)) {
           domCity = "";
           domDistrict = "";
           domSubDistrict = "";
        }
      } else {
        dynamicDomCities = [];
        domCity = "";
      }
    })();
  });

  $effect(() => {
    (async () => {
      if (domCity) {
        domDistrictsLoading = true;
        const result = await getAdministrativeAreas({ parent_id: domCity });
        dynamicDomDistricts = result?.data || [];
        domDistrictsLoading = false;

        if (sameAsMain && mainDistrict && dynamicDomDistricts.some(d => d.id === mainDistrict)) {
           domDistrict = mainDistrict;
        } else if (!dynamicDomDistricts.find(d => d.id === domDistrict)) {
           domDistrict = "";
           domSubDistrict = "";
        }
      } else {
        dynamicDomDistricts = [];
        domDistrict = "";
      }
    })();
  });

  $effect(() => {
    (async () => {
      if (domDistrict) {
        domSubDistrictsLoading = true;
        const result = await getAdministrativeAreas({ parent_id: domDistrict });
        dynamicDomSubDistricts = result?.data || [];
        domSubDistrictsLoading = false;

        if (sameAsMain && mainSubDistrict && dynamicDomSubDistricts.some(s => s.id === mainSubDistrict)) {
           domSubDistrict = mainSubDistrict;
        } else if (!dynamicDomSubDistricts.find(s => s.id === domSubDistrict)) {
           domSubDistrict = "";
        }
      } else {
        dynamicDomSubDistricts = [];
        domSubDistrict = "";
      }
    })();
  });

  const handleToBack = () => {
    goto("/busines-entities/employees");
  };

  const handleSubmit = async (e: Event) => {
    e.preventDefault();
    if (!employee?.id) return;
    if (!employeeNo || !fullName || !jobId || !organizationId) {
      toast.error("Please fill in all required fields.");
      return;
    }

    loading = true;

    const payload: EmployeeRequest = {
      id: employee.id,
      employee_no: employeeNo,
      full_name: fullName,
      job_id: jobId,
      organization_id: organizationId,
      location_id: locationId,
      nik,
      nkk,
      gender,
      place_of_birth: placeOfBirth,
      date_of_birth: dateOfBirth,
      blood_type: bloodType,
      mother_name: motherName,
      religion,
      marital_status: maritalStatus,
      number_of_child: numberOfChild,
      mobile_no: mobileNo,
      npwp,
      bpjs,
      main_address: {
        street: mainStreet,
        city: mainCity,
        province: mainProvince,
        postal_code: mainPostalCode,    
        country: mainCountry,
        area_id: mainSubDistrict,
      },
      domicile_address: { 
        street: domStreet,
        city: domCity,
        province: domProvince,
        postal_code: domPostalCode,    
        country: domCountry,
        area_id: domSubDistrict,
      },
      emergency_name: emergencyName,
      emergency_relationship: emergencyRelationship,
      emergency_phone: emergencyPhone,
      employment_status: employmentStatus,
      date_of_hire: dateOfHire,
      date_of_termination: dateOfTermination || null,
      date_of_permanent: dateOfPermanent,
      grade,
      manager_id: managerId,
      employee_educations: educations.map((e) => ({
        ...e,
        graduation_year: Number((e as unknown as { graduation_year: number | string }).graduation_year) || 0,
        gpa: Number((e as unknown as { gpa: number | string }).gpa) || 0,
      })),
    }; 

    console.log('payload', payload);

    try {
      const result = isEmployee ? await editEmployee(employee.id, payload) : await createEmployee(employee.id, payload); 
      toast.success(result?.message ?? "Employee updated successfully");
      window.location.replace("/busines-entities/employees");
    } catch (err) {
      toast.error(String(err));
    } finally {
      loading = false;
    }
  };


</script>

<div class="flex flex-col gap-4 px-4 py-2">
  <form onsubmit={handleSubmit} class="grid gap-4">
    <Card>
      <CardHeader>
        <div class="flex items-center gap-2">
          <ArrowLeftIcon onclick={handleToBack} class="cursor-pointer" />
          <h2 class="text-lg font-semibold">Edit Employee</h2>
        </div>
      </CardHeader>
      <CardContent class="grid gap-6">
        <div class="grid grid-cols-1 gap-4 md:grid-cols-2">
          <div class="grid gap-2">
            <Label for="employeeNo">Employee No</Label>
            <Input
              id="employeeNo"
              bind:value={employeeNo}
              required
              placeholder="Employee number"
            />
          </div>
          <div class="grid gap-2">
            <Label for="fullName">Full Name</Label>
            <Input
              id="fullName"
              bind:value={fullName}
              required
              placeholder="Full name"
            />
          </div>
        </div>

        <div class="grid grid-cols-1 gap-4 md:grid-cols-2">
          <div class="grid gap-2">
            <Label>Job</Label>
            <Select.Root type="single" bind:value={jobId}>
              <Select.Trigger class="w-full">
                {jobTriggerContent}
              </Select.Trigger>
              <Select.Content>
                <Select.Group>
                  {#each jobsLookup as job (job.id)}
                    <Select.Item value={job.id ?? ""} label={job.title ?? ""}>
                      {job.title}
                    </Select.Item>
                  {/each}
                </Select.Group>
              </Select.Content>
            </Select.Root>
          </div>
          <div class="grid gap-2">
            <Label>Organization</Label>
            <Select.Root type="single" bind:value={organizationId}>
              <Select.Trigger class="w-full">
                {organizationTriggerContent}
              </Select.Trigger>
              <Select.Content>
                <Select.Group>
                  {#each organizationsLookup as org (org.id)}
                    <Select.Item value={org.id ?? ""} label={org.name ?? ""}>
                      {org.name}
                    </Select.Item>
                  {/each}
                </Select.Group>
              </Select.Content>
            </Select.Root>
          </div>
        </div>

        <div class="grid grid-cols-1 gap-4 md:grid-cols-2">
          <div class="grid gap-2">
            <Label>Location</Label>
            <Select.Root type="single" bind:value={locationId}>
              <Select.Trigger class="w-full">
                {locationTriggerContent}
              </Select.Trigger>
              <Select.Content>
                <Select.Group>
                  {#each locationsLookup as loc (loc.id)}
                    <Select.Item value={loc.id ?? ""} label={loc.name ?? ""}>
                      {loc.name}
                    </Select.Item>
                  {/each}
                </Select.Group>
              </Select.Content>
            </Select.Root>
          </div>
          <div class="grid gap-2">
            <Label>Manager</Label>
            <Select.Root type="single" bind:value={managerId}>
              <Select.Trigger class="w-full">
                {managerTriggerContent}
              </Select.Trigger>
              <Select.Content>
                <Select.Group>
                  {#each managersLookup as mgr (mgr.id)}
                    <Select.Item value={mgr.id ?? ""} label={mgr.name ?? ""}>
                      {mgr.name}
                    </Select.Item>
                  {/each}
                </Select.Group>
              </Select.Content>
            </Select.Root>
          </div>
        </div>

        <div class="grid grid-cols-1 gap-4 md:grid-cols-2">
          <div class="grid gap-2">
            <Label for="nik">NIK</Label>
            <Input id="nik" bind:value={nik} placeholder="NIK" />
          </div>
          <div class="grid gap-2">
            <Label for="nkk">NKK</Label>
            <Input id="nkk" bind:value={nkk} placeholder="NKK" />
          </div>
        </div>

        <div class="grid grid-cols-1 gap-4 md:grid-cols-3">
          <div class="grid gap-2">
            <Label for="gender">Gender</Label>
            <Input id="gender" bind:value={gender} placeholder="Gender" />
          </div>
          <div class="grid gap-2">
            <Label for="maritalStatus">Marital Status</Label>
            <Input
              id="maritalStatus"
              bind:value={maritalStatus}
              placeholder="Marital status"
            />
          </div>
          <div class="grid gap-2">
            <Label for="numberOfChild">Number Of Child</Label>
            <Input
              id="numberOfChild"
              bind:value={numberOfChild}
              placeholder="Number of child"
            />
          </div>
        </div>

        <div class="grid grid-cols-1 gap-4 md:grid-cols-3">
          <div class="grid gap-2">
            <Label for="placeOfBirth">Place Of Birth</Label>
            <Input
              id="placeOfBirth"
              bind:value={placeOfBirth}
              placeholder="Place of birth"
            />
          </div>
          <div class="grid gap-2">
            <Label for="dateOfBirth">Date Of Birth</Label>
            <Input
              id="dateOfBirth"
              type="date"
              bind:value={dateOfBirth}
              placeholder="Date of birth"
            />
          </div>
          <div class="grid gap-2">
            <Label for="bloodType">Blood Type</Label>
            <Input id="bloodType" bind:value={bloodType} placeholder="Blood type" />
          </div>
        </div>

        <div class="grid grid-cols-1 gap-4 md:grid-cols-3">
          <div class="grid gap-2">
            <Label for="motherName">Mother Name</Label>
            <Input
              id="motherName"
              bind:value={motherName}
              placeholder="Mother name"
            />
          </div>
          <div class="grid gap-2">
            <Label for="religion">Religion</Label>
            <Input id="religion" bind:value={religion} placeholder="Religion" />
          </div>
          <div class="grid gap-2">
            <Label for="mobileNo">Mobile No</Label>
            <Input
              id="mobileNo"
              bind:value={mobileNo}
              placeholder="Mobile number"
            />
          </div>
        </div>

        <div class="grid grid-cols-1 gap-4 md:grid-cols-2">
          <div class="grid gap-2">
            <Label for="npwp">NPWP</Label>
            <Input id="npwp" bind:value={npwp} placeholder="NPWP" />
          </div>
          <div class="grid gap-2">
            <Label for="bpjs">BPJS</Label>
            <Input id="bpjs" bind:value={bpjs} placeholder="BPJS" />
          </div>
        </div>

        <!-- Main Address Section -->
        <div class="grid gap-4 rounded-md border p-4">
          <h3 class="text-base font-semibold">Main Address</h3>
          <div class="grid grid-cols-1 gap-4 md:grid-cols-2">
            <div class="grid gap-2">
              <Label for="mainStreet">Street</Label>
              <Input
                id="mainStreet"
                bind:value={mainStreet}
                placeholder="Street address"
              />
            </div>
            <div class="grid gap-2">
              <Label for="mainCountry">Country</Label>
              <Input
                id="mainCountry"
                bind:value={mainCountry}
                placeholder="Country"
              />
            </div>
          </div>
          
          <div class="grid grid-cols-1 gap-4 md:grid-cols-2">
            <div class="grid gap-2">
              <Label>Province</Label>
              <Select.Root type="single" bind:value={mainProvince}>
                <Select.Trigger class="w-full">
                  {administrativeProvinces.find((p) => p.id === mainProvince)?.name ?? "Select Province"}
                </Select.Trigger>
                <Select.Content>
                  {#each administrativeProvinces as province (province.id)}
                    <Select.Item value={province.id} label={province.name}>{province.name}</Select.Item>
                  {/each}
                </Select.Content>
              </Select.Root>
            </div>
            <div class="grid gap-2">
              <Label>City</Label>
              <Select.Root type="single" bind:value={mainCity} disabled={!mainProvince || mainCitiesLoading}>
                <Select.Trigger class="w-full">
                  {#if mainCitiesLoading}
                     <div class="flex items-center gap-2"><Spinner class="h-4 w-4" /> Loading...</div>
                  {:else}
                     {dynamicMainCities.find((c) => c.id === mainCity)?.name ?? "Select City"}
                  {/if}
                </Select.Trigger>
                <Select.Content>
                  {#each dynamicMainCities as city (city.id)}
                    <Select.Item value={city.id} label={city.name}>{city.name}</Select.Item>
                  {/each}
                </Select.Content>
              </Select.Root>
            </div>
          </div>

          <div class="grid grid-cols-1 gap-4 md:grid-cols-2">
            <div class="grid gap-2">
              <Label>District</Label>
              <Select.Root type="single" bind:value={mainDistrict} disabled={!mainCity || mainDistrictsLoading}>
                <Select.Trigger class="w-full">
                  {#if mainDistrictsLoading}
                     <div class="flex items-center gap-2"><Spinner class="h-4 w-4" /> Loading...</div>
                  {:else}
                     {dynamicMainDistricts.find((d) => d.id === mainDistrict)?.name ?? "Select District"}
                  {/if}
                </Select.Trigger>
                <Select.Content>
                  {#each dynamicMainDistricts as district (district.id)}
                    <Select.Item value={district.id} label={district.name}>{district.name}</Select.Item>
                  {/each}
                </Select.Content>
              </Select.Root>
            </div>
            <div class="grid gap-2">
              <Label>Sub District</Label>
              <Select.Root type="single" bind:value={mainSubDistrict} disabled={!mainDistrict || mainSubDistrictsLoading}>
                <Select.Trigger class="w-full">
                   {#if mainSubDistrictsLoading}
                     <div class="flex items-center gap-2"><Spinner class="h-4 w-4" /> Loading...</div>
                  {:else}
                     {dynamicMainSubDistricts.find((s) => s.id === mainSubDistrict)?.name ?? "Select Sub District"}
                  {/if}
                </Select.Trigger>
                <Select.Content>
                  {#each dynamicMainSubDistricts as subDistrict (subDistrict.id)}
                    <Select.Item value={subDistrict.id} label={subDistrict.name}>{subDistrict.name}</Select.Item>
                  {/each}
                </Select.Content>
              </Select.Root>
            </div>
          </div>

          <div class="grid gap-2">
            <Label for="mainPostalCode">Postal Code</Label>
            <Input
              id="mainPostalCode"
              bind:value={mainPostalCode}
              placeholder="Postal code"
            />
          </div>
        </div>

        <!-- Domicile Address Section -->
        <div class="grid gap-4 rounded-md border p-4">
          <div class="flex items-center justify-between">
            <h3 class="text-base font-semibold">Domicile Address</h3>
            <div class="flex items-center gap-2">
              <Checkbox id="sameAsMain" bind:checked={sameAsMain} />
              <Label for="sameAsMain" class="cursor-pointer">Same as Main Address</Label>
            </div>
          </div>
          
          <div class="grid grid-cols-1 gap-4 md:grid-cols-2">
            <div class="grid gap-2">
              <Label for="domStreet">Street</Label>
              <Input
                id="domStreet"
                bind:value={domStreet}
                placeholder="Street address"
                disabled={sameAsMain}
              />
            </div>
            <div class="grid gap-2">
              <Label for="domCountry">Country</Label>
              <Input
                id="domCountry"
                bind:value={domCountry}
                placeholder="Country"
                disabled={sameAsMain}
              />
            </div>
          </div>
          
          <div class="grid grid-cols-1 gap-4 md:grid-cols-2">
            <div class="grid gap-2">
              <Label>Province</Label>
              <Select.Root type="single" bind:value={domProvince} disabled={sameAsMain}>
                <Select.Trigger class="w-full">
                  {administrativeProvinces.find((p) => p.id === domProvince)?.name ?? "Select Province"}
                </Select.Trigger>
                <Select.Content>
                  {#each administrativeProvinces as province (province.id)}
                    <Select.Item value={province.id} label={province.name}>{province.name}</Select.Item>
                  {/each}
                </Select.Content>
              </Select.Root>
            </div>
            <div class="grid gap-2">
              <Label>City</Label>
              <Select.Root type="single" bind:value={domCity} disabled={!domProvince || domCitiesLoading || sameAsMain}>
                <Select.Trigger class="w-full">
                   {#if domCitiesLoading}
                     <div class="flex items-center gap-2"><Spinner class="h-4 w-4" /> Loading...</div>
                  {:else}
                     {dynamicDomCities.find((c) => c.id === domCity)?.name ?? "Select City"}
                  {/if}
                </Select.Trigger>
                <Select.Content>
                  {#each dynamicDomCities as city (city.id)}
                    <Select.Item value={city.id} label={city.name}>{city.name}</Select.Item>
                  {/each}
                </Select.Content>
              </Select.Root>
            </div>
          </div>

          <div class="grid grid-cols-1 gap-4 md:grid-cols-2">
            <div class="grid gap-2">
              <Label>District</Label>
              <Select.Root type="single" bind:value={domDistrict} disabled={!domCity || domDistrictsLoading || sameAsMain}>
                <Select.Trigger class="w-full">
                   {#if domDistrictsLoading}
                     <div class="flex items-center gap-2"><Spinner class="h-4 w-4" /> Loading...</div>
                  {:else}
                     {dynamicDomDistricts.find((d) => d.id === domDistrict)?.name ?? "Select District"}
                  {/if}
                </Select.Trigger>
                <Select.Content>
                  {#each dynamicDomDistricts as district (district.id)}
                    <Select.Item value={district.id} label={district.name}>{district.name}</Select.Item>
                  {/each}
                </Select.Content>
              </Select.Root>
            </div>
            <div class="grid gap-2">
              <Label>Sub District</Label>
              <Select.Root type="single" bind:value={domSubDistrict} disabled={!domDistrict || domSubDistrictsLoading || sameAsMain}>
                <Select.Trigger class="w-full">
                   {#if domSubDistrictsLoading}
                     <div class="flex items-center gap-2"><Spinner class="h-4 w-4" /> Loading...</div>
                  {:else}
                     {dynamicDomSubDistricts.find((s) => s.id === domSubDistrict)?.name ?? "Select Sub District"}
                  {/if}
                </Select.Trigger>
                <Select.Content>
                  {#each dynamicDomSubDistricts as subDistrict (subDistrict.id)}
                    <Select.Item value={subDistrict.id} label={subDistrict.name}>{subDistrict.name}</Select.Item>
                  {/each}
                </Select.Content>
              </Select.Root>
            </div>
          </div>

          <div class="grid gap-2">
            <Label for="domPostalCode">Postal Code</Label>
            <Input
              id="domPostalCode"
              bind:value={domPostalCode}
              placeholder="Postal code"
              disabled={sameAsMain}
            />
          </div>
        </div>

        <div class="grid grid-cols-1 gap-4 md:grid-cols-3">
          <div class="grid gap-2">
            <Label for="emergencyName">Emergency Name</Label>
            <Input
              id="emergencyName"
              bind:value={emergencyName}
              placeholder="Emergency contact name"
            />
          </div>
          <div class="grid gap-2">
            <Label for="emergencyRelationship">Relationship</Label>
            <Input
              id="emergencyRelationship"
              bind:value={emergencyRelationship}
              placeholder="Relationship"
            />
          </div>
          <div class="grid gap-2">
            <Label for="emergencyPhone">Phone</Label>
            <Input
              id="emergencyPhone"
              bind:value={emergencyPhone}
              placeholder="Phone number"
            />
          </div>
        </div>

        <div class="grid grid-cols-1 gap-4 md:grid-cols-3">
          <div class="grid gap-2">
            <Label for="employmentStatus">Employment Status</Label>
            <Input
              id="employmentStatus"
              bind:value={employmentStatus}
              placeholder="Employment status"
            />
          </div>
          <div class="grid gap-2">
            <Label for="dateOfHire">Date Of Hire</Label>
            <Input
              id="dateOfHire"
              type="date"
              bind:value={dateOfHire}
              placeholder="Date of hire"
            />
          </div>
          <div class="grid gap-2">
            <Label for="dateOfPermanent">Date Of Permanent</Label>
            <Input
              id="dateOfPermanent"
              type="date"
              bind:value={dateOfPermanent}
              placeholder="Date of permanent"
            />
          </div>
        </div>

        <div class="grid grid-cols-1 gap-4 md:grid-cols-2">
          <div class="grid gap-2">
            <Label for="dateOfTermination">Date Of Termination</Label>
            <Input
              id="dateOfTermination"
              type="date"
              bind:value={dateOfTermination}
              placeholder="Date of termination"
            />
          </div>
          <div class="grid gap-2">
            <Label for="grade">Grade</Label>
            <Input id="grade" bind:value={grade} placeholder="Grade" />
          </div>
        </div>

        <!-- Education Section -->
        <div class="grid gap-4 rounded-md border p-4">
          <div class="flex items-center justify-between">
            <h3 class="text-base font-semibold">Education</h3>
            <Button variant="outline" size="sm" onclick={addEducation}>
              <PlusIcon class="mr-2 h-4 w-4" /> Add Education
            </Button>
          </div>

          {#each educations as edu, index}
            <div class="grid gap-4 rounded-md border border-dashed p-4">
              <div class="flex items-center justify-between">
                <h4 class="text-sm font-medium">Education #{index + 1}</h4>
                <Button
                  variant="ghost"
                  size="icon"
                  onclick={() => removeEducation(index)}
                  class="text-destructive hover:bg-destructive/10 hover:text-destructive"
                >
                  <Trash2Icon class="h-4 w-4" />
                </Button>
              </div>

              <div class="grid grid-cols-1 gap-4 md:grid-cols-2">
                <div class="grid gap-2">
                  <Label for="edu-level-{index}">Education Level</Label>
                  <Input
                    id="edu-level-{index}"
                    bind:value={edu.education_level}
                    placeholder="e.g., Bachelor's, Master's, Diploma"
                  />
                </div>
                <div class="grid gap-2">
                  <Label for="edu-major-{index}">Major</Label>
                  <Input
                    id="edu-major-{index}"
                    bind:value={edu.major}
                    placeholder="e.g., Computer Science"
                  />
                </div>
              </div>

              <div class="grid grid-cols-1 gap-4 md:grid-cols-2">
                <div class="grid gap-2">
                  <Label for="edu-inst-name-{index}">Institution Name</Label>
                  <Input
                    id="edu-inst-name-{index}"
                    bind:value={edu.institution_name}
                    placeholder="e.g., University of Jakarta"
                  />
                </div>
                <div class="grid gap-2">
                  <Label for="edu-inst-loc-{index}">Institution Location</Label>
                  <Input
                    id="edu-inst-loc-{index}"
                    bind:value={edu.institution_location}
                    placeholder="e.g., Jakarta, Indonesia"
                  />
                </div>
              </div>

              <div class="grid grid-cols-1 gap-4 md:grid-cols-2">
                <div class="grid gap-2">
                  <Label for="edu-started-{index}">Started Date</Label>
                  <Input
                    id="edu-started-{index}"
                    type="date"
                    bind:value={edu.started_date}
                  />
                </div>
                <div class="grid gap-2">
                  <Label for="edu-ended-{index}">Ended Date</Label>
                  <Input
                    id="edu-ended-{index}"
                    type="date"
                    bind:value={edu.ended_date}
                  />
                </div>
              </div>

              <div class="grid grid-cols-1 gap-4 md:grid-cols-2">
                <div class="grid gap-2">
                  <Label for="edu-grad-year-{index}">Graduation Year</Label>
                  <Input
                    id="edu-grad-year-{index}"
                    type="number"
                    bind:value={edu.graduation_year}
                    placeholder="e.g., 2022"
                  />
                </div>
                <div class="grid gap-2">
                  <Label for="edu-gpa-{index}">GPA</Label>
                  <Input
                    id="edu-gpa-{index}"
                    type="number"
                    step="0.01"
                    bind:value={edu.gpa}
                    placeholder="e.g., 3.75"
                  />
                </div>
              </div>

              <div class="grid grid-cols-1 gap-4 md:grid-cols-2">
                <div class="grid gap-2">
                  <Label for="edu-cert-no-{index}">Certificate No</Label>
                  <Input
                    id="edu-cert-no-{index}"
                    bind:value={edu.certificate_no}
                    placeholder="Certificate number"
                  />
                </div>
                <div class="grid gap-2">
                  <ImageUpload
                    document_id={edu.document_id}
                    onUpload={(id: string) => (edu.document_id = id)}
                  />
                </div>
              </div>
            </div>
          {/each}

          {#if educations.length === 0}
            <div class="py-4 text-center text-sm text-muted-foreground">
              No education history added.
            </div>
          {/if}
        </div>

        <div class="flex items-center justify-end gap-2">
          <a href="/busines-entities/employee">Cancel</a>
          <Button type="submit" disabled={loading} class="px-6">
            {loading ? "Saving..." : "Edit Employee"}
          </Button>
        </div>
      </CardContent>
    </Card>
  </form>
</div>
