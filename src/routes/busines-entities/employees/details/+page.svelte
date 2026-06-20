<script lang="ts">
  import { goto } from "$app/navigation";
  import {
    Card,
    CardContent,
    CardHeader,
    CardTitle,
  } from "$lib/components/ui/card";
  import { Label } from "$lib/components/ui/label";
  import * as Tabs from "$lib/components/ui/tabs";
  import type { Employee as EmployeePage } from "$lib/models/employee/types";
  import { cn } from "$lib/utils";
  import ArrowLeftIcon from "@lucide/svelte/icons/arrow-left";

  type EmployeeItem = EmployeePage["contents"][number];

  const { data } = $props();
  const employee = $derived((data?.employee ?? null) as EmployeeItem | null);

  const handleToBack = () => {
    goto("/busines-entities/employees");
  };

  const rolesText = (u: EmployeeItem | null) => {
    const roles = u?.roles ?? [];
    if (roles.length === 0) return "—";
    return roles.map((r) => r.name || r.role_id).filter(Boolean).join(", ");
  };

  const formatDate = (dateStr: string | undefined | null) => {
    if (!dateStr) return "—";
    return dateStr;
  };
</script>

<div class="flex flex-col gap-4 px-4 py-2">
  {#if data.error}
    <div class="text-destructive border-destructive rounded-md border p-4">
      {data.message}
    </div>
  {:else if employee}
    <Card>
      <CardHeader>
        <div class="flex items-center gap-2">
          <ArrowLeftIcon onclick={handleToBack} class="cursor-pointer" />
          <div class="flex flex-col">
            <CardTitle>{employee.name || "Employee Details"}</CardTitle>
            <p class="text-muted-foreground text-sm">
              {employee.employee_no || "—"}
            </p>
          </div>
          <div class="ml-auto">
            <div
              class={cn(
                "rounded-full px-2.5 py-0.5 text-xs font-semibold transition-colors focus:outline-none focus:ring-2 focus:ring-offset-2",
                employee.is_active
                  ? "bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-300"
                  : "bg-red-100 text-red-800 dark:bg-red-900 dark:text-red-300",
              )}
            >
              {employee.is_active ? "Active" : "Inactive"}
            </div>
          </div>
        </div>
      </CardHeader>
      <CardContent>
        <Tabs.Root value="overview" class="w-full">
          <Tabs.List class="grid w-full grid-cols-4">
            <Tabs.Trigger value="overview">Overview</Tabs.Trigger>
            <Tabs.Trigger value="personal">Personal Info</Tabs.Trigger>
            <Tabs.Trigger value="address">Address & Contact</Tabs.Trigger>
            <Tabs.Trigger value="employment">Employment</Tabs.Trigger>
          </Tabs.List>
          
          <!-- Overview Tab -->
          <Tabs.Content value="overview" class="mt-4 grid gap-4">
            <div class="grid grid-cols-1 gap-4 md:grid-cols-2">
              <div class="grid gap-2">
                <Label>Full Name</Label>
                <div class="bg-muted/50 rounded-md border p-2">
                  {employee.name || "—"}
                </div>
              </div>
              <div class="grid gap-2">
                <Label>Username</Label>
                <div class="bg-muted/50 rounded-md border p-2">
                  {employee.username || "—"}
                </div>
              </div>
            </div>

            <div class="grid grid-cols-1 gap-4 md:grid-cols-2">
              <div class="grid gap-2">
                <Label>Job Title</Label>
                <div class="bg-muted/50 rounded-md border p-2">
                  {employee.job?.title || "—"}
                </div>
              </div>
              <div class="grid gap-2">
                <Label>Organization</Label>
                <div class="bg-muted/50 rounded-md border p-2">
                  {employee.organization?.name || "—"}
                </div>
              </div>
            </div>

            <div class="grid grid-cols-1 gap-4 md:grid-cols-2">
              <div class="grid gap-2">
                <Label>Location</Label>
                <div class="bg-muted/50 rounded-md border p-2">
                  {employee.location?.name || "—"}
                </div>
              </div>
              <div class="grid gap-2">
                <Label>Email</Label>
                <div class="bg-muted/50 rounded-md border p-2">
                  {employee.email || "—"}
                </div>
              </div>
            </div>

            <div class="grid gap-2">
              <Label>Roles</Label>
              <div class="bg-muted/50 rounded-md border p-2">
                {rolesText(employee)}
              </div>
            </div>
          </Tabs.Content>

          <!-- Personal Info Tab -->
          <Tabs.Content value="personal" class="mt-4 grid gap-4">
            <div class="grid grid-cols-1 gap-4 md:grid-cols-3">
              <div class="grid gap-2">
                <Label>NIK</Label>
                <div class="bg-muted/50 rounded-md border p-2">
                  {employee.nik || "—"}
                </div>
              </div>
              <div class="grid gap-2">
                <Label>NKK</Label>
                <div class="bg-muted/50 rounded-md border p-2">
                  {employee.nkk || "—"}
                </div>
              </div>
              <div class="grid gap-2">
                <Label>Gender</Label>
                <div class="bg-muted/50 rounded-md border p-2">
                  {employee.gender || "—"}
                </div>
              </div>
            </div>

            <div class="grid grid-cols-1 gap-4 md:grid-cols-3">
              <div class="grid gap-2">
                <Label>Place of Birth</Label>
                <div class="bg-muted/50 rounded-md border p-2">
                  {employee.place_of_birth || "—"}
                </div>
              </div>
              <div class="grid gap-2">
                <Label>Date of Birth</Label>
                <div class="bg-muted/50 rounded-md border p-2">
                  {formatDate(employee.date_of_birth)}
                </div>
              </div>
              <div class="grid gap-2">
                <Label>Blood Type</Label>
                <div class="bg-muted/50 rounded-md border p-2">
                  {employee.blood_type || "—"}
                </div>
              </div>
            </div>

            <div class="grid grid-cols-1 gap-4 md:grid-cols-3">
              <div class="grid gap-2">
                <Label>Mother's Name</Label>
                <div class="bg-muted/50 rounded-md border p-2">
                  {employee.mother_name || "—"}
                </div>
              </div>
              <div class="grid gap-2">
                <Label>Religion</Label>
                <div class="bg-muted/50 rounded-md border p-2">
                  {employee.religion || "—"}
                </div>
              </div>
              <div class="grid gap-2">
                <Label>Marital Status</Label>
                <div class="bg-muted/50 rounded-md border p-2">
                  {employee.marital_status || "—"}
                </div>
              </div>
            </div>

            <div class="grid grid-cols-1 gap-4 md:grid-cols-3">
              <div class="grid gap-2">
                <Label>Number of Children</Label>
                <div class="bg-muted/50 rounded-md border p-2">
                  {employee.number_of_child || "0"}
                </div>
              </div>
              <div class="grid gap-2">
                <Label>NPWP</Label>
                <div class="bg-muted/50 rounded-md border p-2">
                  {employee.npwp || "—"}
                </div>
              </div>
              <div class="grid gap-2">
                <Label>BPJS</Label>
                <div class="bg-muted/50 rounded-md border p-2">
                  {employee.bpjs || "—"}
                </div>
              </div>
            </div>
          </Tabs.Content>

          <!-- Address & Contact Tab -->
          <Tabs.Content value="address" class="mt-4 grid gap-4">
            <div class="grid grid-cols-1 gap-4 md:grid-cols-2">
              <div class="grid gap-2">
                <Label>Mobile Number</Label>
                <div class="bg-muted/50 rounded-md border p-2">
                  {employee.mobile_no || "—"}
                </div>
              </div>
              <div class="grid gap-2">
                <Label>Email</Label>
                <div class="bg-muted/50 rounded-md border p-2">
                  {employee.email || "—"}
                </div>
              </div>
            </div>

            <div class="grid gap-4 md:grid-cols-2">
              <Card>
                <CardHeader>
                  <CardTitle class="text-base">Main Address</CardTitle>
                </CardHeader>
                <CardContent class="grid gap-2">
                  <div class="grid gap-1">
                    <Label class="text-xs text-muted-foreground">Address Line</Label>
                    <div>{employee.address?.address_line || "—"}</div>
                  </div>
                  <div class="grid gap-1">
                    <Label class="text-xs text-muted-foreground">Area</Label>
                    <div>{employee.address?.area?.name || "—"}</div>
                  </div>
                  <div class="grid grid-cols-2 gap-2">
                    <div class="grid gap-1">
                      <Label class="text-xs text-muted-foreground">Postal Code</Label>
                      <div>{employee.address?.postal_code || "—"}</div>
                    </div>
                    <div class="grid gap-1">
                      <Label class="text-xs text-muted-foreground">Country</Label>
                      <div>{employee.address?.country || "—"}</div>
                    </div>
                  </div>
                </CardContent>
              </Card>

              <Card>
                <CardHeader>
                  <CardTitle class="text-base">Domicile Address</CardTitle>
                </CardHeader>
                <CardContent class="grid gap-2">
                  <div class="grid gap-1">
                    <Label class="text-xs text-muted-foreground">Address Line</Label>
                    <div>{employee.domicile?.address_line || "—"}</div>
                  </div>
                  <div class="grid gap-1">
                    <Label class="text-xs text-muted-foreground">Area</Label>
                    <div>{employee.domicile?.area?.name || "—"}</div>
                  </div>
                  <div class="grid grid-cols-2 gap-2">
                    <div class="grid gap-1">
                      <Label class="text-xs text-muted-foreground">Postal Code</Label>
                      <div>{employee.domicile?.postal_code || "—"}</div>
                    </div>
                    <div class="grid gap-1">
                      <Label class="text-xs text-muted-foreground">Country</Label>
                      <div>{employee.domicile?.country || "—"}</div>
                    </div>
                  </div>
                </CardContent>
              </Card>
            </div>
          </Tabs.Content>

          <!-- Employment Tab -->
          <Tabs.Content value="employment" class="mt-4 grid gap-4">
             <div class="grid grid-cols-1 gap-4 md:grid-cols-2">
              <div class="grid gap-2">
                <Label>Employment Status</Label>
                <div class="bg-muted/50 rounded-md border p-2">
                  {employee.employment_status || "—"}
                </div>
              </div>
              <div class="grid gap-2">
                <Label>Grade</Label>
                <div class="bg-muted/50 rounded-md border p-2">
                  {employee.grade || "—"}
                </div>
              </div>
            </div>

            <div class="grid grid-cols-1 gap-4 md:grid-cols-3">
              <div class="grid gap-2">
                <Label>Date of Hire</Label>
                <div class="bg-muted/50 rounded-md border p-2">
                  {formatDate(employee.date_of_hire)}
                </div>
              </div>
              <div class="grid gap-2">
                <Label>Date of Permanent</Label>
                <div class="bg-muted/50 rounded-md border p-2">
                  {formatDate(employee.date_of_permanent)}
                </div>
              </div>
              <div class="grid gap-2">
                <Label>Date of Termination</Label>
                <div class="bg-muted/50 rounded-md border p-2">
                  {formatDate(employee.date_of_termination)}
                </div>
              </div>
            </div>

            <div class="grid grid-cols-1 gap-4 md:grid-cols-2">
              <div class="grid gap-2">
                 <Label>Manager ID</Label>
                 <div class="bg-muted/50 rounded-md border p-2">
                   {employee.manager_id || "—"}
                 </div>
              </div>
            </div>

            <div class="mt-4 border-t pt-4">
              <h4 class="mb-4 text-sm font-semibold">Emergency Contact</h4>
              <div class="grid grid-cols-1 gap-4 md:grid-cols-3">
                <div class="grid gap-2">
                  <Label>Name</Label>
                  <div class="bg-muted/50 rounded-md border p-2">
                    {employee.emergency_name || "—"}
                  </div>
                </div>
                <div class="grid gap-2">
                  <Label>Relationship</Label>
                  <div class="bg-muted/50 rounded-md border p-2">
                    {employee.emergency_relationship || "—"}
                  </div>
                </div>
                <div class="grid gap-2">
                  <Label>Phone</Label>
                  <div class="bg-muted/50 rounded-md border p-2">
                    {employee.emergency_phone || "—"}
                  </div>
                </div>
              </div>
            </div>
          </Tabs.Content>
        </Tabs.Root>
      </CardContent>
    </Card>
  {:else}
    <div>Loading...</div>
  {/if}
</div>
