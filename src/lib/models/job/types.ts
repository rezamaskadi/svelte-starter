import type { Organization } from "../organization/types";

export interface Job {
  id: string;
  is_active: boolean;
  actions: string[];
  available_actions: string[];
  code: string;
  title: string;
  description: string;
  level: string;
  organization: Organization;
  roles: { id: string; name: string }[];
}

export interface JobRequest {
  is_active: boolean;
  code: string;
  title: string;
  description: string;
  organization_id: string;
  role_id: string[];
}
