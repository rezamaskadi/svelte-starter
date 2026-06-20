import type { Location } from "../location/types";

export interface Organization {
  id?: string;
  is_active?: boolean;
  available_actions?: string[];
  actions?: string[];
  parent_id?: string;
  index?: number;
  level?: number;
  code?: string;
  name?: string;
  description?: string;
  location?: Location;
}

export interface OrganizationCreateRequest {
  parent_id: string;
  code: string;
  name: string;
  description: string;
  location_id: string;
}
