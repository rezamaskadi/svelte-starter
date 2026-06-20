import FileTextIcon from "@lucide/svelte/icons/file-text";
import type { Job } from "./job/types";

/** START TYPES FOR GET */

export interface User {
  id: string;
  available_actions?: string[];
  is_active: boolean;
  actions: string[];
  name: string;
  username: string;
  email: string;
  image_id: string;
  employee_no?: string;
  job?: Job;
  organization?: string;
  location?: string;
  nik?: string;
  nkk?: string;
  gender?: string;
  place_of_birth?: string;
  date_of_birth?: string;
  blood_type?: string;
  mother_name?: string;
  religion?: string;
  marital_status?: string;
  number_of_child?: number;
  mobile_no?: string;
  npwp?: string;
  bpjs?: string;
  address?: string;
  domicile?: string;
  emergency_name?: string;
  emergency_relationship?: string;
  emergency_phone?: string;
  employment_status?: string;
  date_of_hire?: string;
  date_of_termination?: string;
  date_of_permanent?: string;
  grade?: string;
  manager_id?: string;
  roles?: { role_id: string; name: string }[];
  user_type?: string;
  enabled: boolean;
  account_non_expired: boolean;
  account_non_locked: boolean;
}

export interface UserMenu {
  id: string;
  parent_id: string;
  code: string;
  name: string;
  path: string;
  entity: string;
  selected_actions: string;
  actions: string;
  children: UserMenu[];
  is_selected: boolean;
  icon: string;
}

export interface Menus extends UserMenu {
  title: string;
  url: string;
  iconComponent: typeof FileTextIcon;
  level: number;
  num_children: number;
  is_leave: boolean;
  isActive: boolean;
  isChecked: boolean;
  children: Menus[];
}

export interface UserSidebarMenu extends UserMenu {
  title: string;
  url: string;
  iconComponent: typeof FileTextIcon;
  isActive: boolean;
  isChecked: boolean;
  children: UserSidebarMenu[];
}
export interface Holiday {
  id?: string;
  is_active?: boolean;
  available_actions?: string[];
  name?: string;
  holiday_date?: string;
  national?: boolean;
}

/** END TYPES FOR GET */

/** START TYPES FOR POST */
export interface UserRequest {
  id?: string;
  name: string;
  username: string;
  email: string;
  password: string;
  image_id: string;
  roles: { role_id: string }[];
}

export interface MenuRequest {
  parent_id: string;
  code: string;
  icon: string;
  name: string;
  path: string;
  entity: string;
  actions: string;
  selected_actions: string;
  submenus: string[];
}

export interface RoleMenuRequest {
  id: string;
  children: RoleMenuRequest[];
  is_selected: boolean;
  selected_actions: string;
}
export interface RoleRequest {
  code: string;
  name: string;
  description: string;
  is_authority_by_menu: boolean;
  menus: RoleMenuRequest[];
}

/** END TYPES FOR POST */
