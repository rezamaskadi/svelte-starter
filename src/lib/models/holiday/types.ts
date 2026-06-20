export interface Holiday {
  id?: string;
  is_active?: boolean;
  available_actions?: string[];
  name?: string;
  holiday_date?: string;
  national?: boolean;
  entity?: string;
}
