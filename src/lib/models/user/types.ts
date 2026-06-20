export interface UserLookup {
  name: string;
  email: string;
}

export interface UserActivities {
  contents?: {
    id: string;
    ref_id: string;
    start_time: string;
    end_time: string;
    action_code: string;
    username: string;
    description: string;
    target_user_name: string;
    target_object_id: string;
    target_object_code: string;
    result_code: string;
    status: number;
    arguments: string[];
    activity: {
      id: string;
      is_active: string;
      available_actions: string;
      action_code: string;
      logged: number;
      max_activity: number;
      entity: string;
    };
    user: {
      id: string;
      is_active: boolean;
      available_actions: string;
      name: string;
      username: string;
      email: string;
      image_id: string;
      disable_reason: string;
      enable_reason: string;
      account_non_locked: boolean;
      roles: string[];
      account_non_expired: boolean;
      credentials_non_expired: boolean;
      entity: string;
    };
  }[];
  total_pages: number;
  total_elements: number;
  current_page: number;
}
