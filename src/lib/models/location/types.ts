export interface LocationRequest {
  code: string;
  name: string;
  is_active: boolean;
  parent_id: string;
  address: {
    address_line: string;
    address_type: string;
    area_id: string;
    postal_code: string;
    country: string;
    latitude: number;
    longitude: number;
    notes: string;
  };
}
export interface Location {
  id: string;
  is_active: boolean;
  available_actions: string[];
  parent_id: string;
  level: number;
  num_children: number;
  is_leaf: boolean;
  code: string;
  name: string;
  address: {
    id: string;
    is_active: boolean;
    available_actions: string[];
    address_line: string;
    address_type: string;
    area: {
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
    };
    postal_code: string;
    country: string;
    latitude: number;
    longitude: number;
    notes: string;
    entity: string;
  };
  entity: string;
}
