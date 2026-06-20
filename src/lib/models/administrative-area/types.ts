export interface AdministrativeArea {
  id: string;
  is_active: boolean;
  available_actions: string[];
  parent_id: string;
  level: number;
  num_children: number;
  is_leaf: boolean;
  name: string;
  area_type: string;
  code: string;
  postal_code: string;
  entity: string;
}
