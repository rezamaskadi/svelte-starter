<script lang="ts">
  import AmelioreIcon from "$lib/assets/logo-amel.png";
  import NavMain from "$lib/components/nav-main.svelte";
  import * as Sidebar from "$lib/components/ui/sidebar";
  import { COMPANY_NAME, SYSTEM_NAME } from "$lib/constants";
  import type { User, UserMenu } from "$lib/models/types";
  import { getMenuSidebar } from "$lib/utils";
  import type { ComponentProps } from "svelte";

  type SidebarRootProps = ComponentProps<typeof Sidebar.Root>;
  type AppSidebarProps = SidebarRootProps & {
    profile?: User;
    userMenus?: UserMenu[];
  };
  const { userMenus = [], ...restProps }: AppSidebarProps = $props();

  const userMenusList = $derived(() => getMenuSidebar(userMenus));
</script>

<Sidebar.Root collapsible="offcanvas" class="sidebar" {...restProps}>
  <Sidebar.Header>
    <Sidebar.Menu>
      <Sidebar.MenuItem>
        <Sidebar.MenuButton
          class="group h-[60px] data-[slot=sidebar-menu-button]:!p-1.5"
        >
          <div class="flex items-center justify-center gap-2">
            <img
              src={AmelioreIcon}
              class="text-primary h-10 w-10"
              alt="Ameliore Logo"
            />
            <div class="flex flex-col justify-center">
              <span
                class="text-sidebar-foreground group-hover:text-primary text-sm transition-colors"
                >{COMPANY_NAME}</span
              >
              <span
                class="text-sidebar-foreground/80 group-hover:text-primary/80 text-sm transition-colors"
                >{SYSTEM_NAME}</span
              >
            </div>
          </div>
        </Sidebar.MenuButton>
      </Sidebar.MenuItem>
    </Sidebar.Menu>
  </Sidebar.Header>
  <Sidebar.Content>
    <NavMain items={userMenusList()} />
  </Sidebar.Content>
</Sidebar.Root>
