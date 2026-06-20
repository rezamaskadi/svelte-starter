export interface User {
  /** Format: uuid */
  id?: string;
  is_active?: boolean;
  available_actions?: string[];
  name?: string;
  username?: string;
  email?: string;
  /** Format: uuid */
  image_id?: string;
  disable_reason?: string;
  enable_reason?: string;
  roles?: UserRole[];
  account_non_locked?: boolean;
  credentials_non_expired?: boolean;
  account_non_expired?: boolean;
}
export interface UserModel {
  from_entity?: User;
  name?: string;
  username?: string;
  email?: string;
  password?: string;
  /** Format: uuid */
  image_id?: string;
  disable_reason?: string;
  enable_reason?: string;
  roles?: UserRoleModel[];
}
export interface UserRole {
  /** Format: uuid */
  header_id?: string;
  /** Format: uuid */
  role_id?: string;
}
export interface UserRoleModel {
  /** Format: uuid */
  role_id?: string;
}
export interface Hierarchical {
  /** Format: uuid */
  id?: string;
  index?: number;
  /** Format: int32 */
  level?: number;
  /** Format: uuid */
  parent_id?: string;
  is_leave?: boolean;
  /** Format: int32 */
  num_children?: number;
}
export interface Role {
  /** Format: uuid */
  id?: string;
  is_active?: boolean;
  available_actions?: string[];
  code?: string;
  name?: string;
  description?: string;
  is_authority_by_menu?: boolean;
  menus?: RoleMenuView[];
}
export interface RoleMenuModel {
  /** Format: uuid */
  id?: string;
  /** Format: uuid */
  parent_id?: string;
  index?: number;
  /** Format: int32 */
  level?: number;
  /** Format: int32 */
  num_children?: number;
  is_leave?: boolean;
  elements?: Hierarchical[];
  is_selected?: boolean;
  selected_actions?: string;
}
export interface RoleMenuView {
  /** Format: uuid */
  header_id?: string;
  /** Format: uuid */
  menu_id?: string;
  actions?: string;
  /** Format: uuid */
  id?: string;
  /** Format: uuid */
  parent_id?: string;
  index?: number;
  /** Format: int32 */
  level?: number;
  /** Format: int32 */
  num_children?: number;
  is_leave?: boolean;
  elements?: Hierarchical[];
  code?: string;
  name?: string;
  path?: string;
  entity?: string;
  selected_actions?: string;
  is_selected?: boolean;
}
export interface RoleModel {
  from_entity?: Role;
  code?: string;
  name?: string;
  description?: string;
  is_authority_by_menu?: boolean;
  menus?: RoleMenuModel[];
}
export interface Menu {
  /** Format: uuid */
  id?: string;
  is_active?: boolean;
  available_actions?: string[];
  /** Format: uuid */
  parent_id?: string;
  /** Format: int32 */
  level?: number;
  /** Format: int32 */
  num_children?: number;
  is_leave?: boolean;
  code?: string;
  icon?: string;
  name?: string;
  path?: string;
  entity?: string;
  actions?: string;
  selected_actions?: string;
  is_selected?: boolean;
  children?: Menu[];
}
export interface MenuModel {
  from_entity?: Menu;
  /** Format: uuid */
  parent_id?: string;
  code?: string;
  icon?: string;
  name?: string;
  path?: string;
  entity?: string;
  actions?: string;
  selected_actions?: string;
  submenus?: MenuModel[];
}
export interface ErrorDetail {
  message?: string;
  type?: string;
  path?: string;
  invalid_value?: string;
}
export interface JwtRequest {
  username?: string;
  password?: string;
}
export interface PageWrapperUser {
  contents?: User[];
  /** Format: int32 */
  total_pages?: number;
  /** Format: int64 */
  total_elements?: number;
  /** Format: int32 */
  current_page?: number;
}
export interface ActiveSession {
  user_name?: string;
  name?: string;
  /** Format: date-time */
  login_date?: string;
  /** Format: date-time */
  expires_at?: string;
}
export interface PageWrapperRole {
  contents?: Role[];
  /** Format: int32 */
  total_pages?: number;
  /** Format: int64 */
  total_elements?: number;
  /** Format: int32 */
  current_page?: number;
}
export interface LookupValue {
  /** Format: uuid */
  id?: string;
  name?: string;
}
export interface Image {
  /** Format: uuid */
  id?: string;
  name?: string;
  content_type?: string;
}
