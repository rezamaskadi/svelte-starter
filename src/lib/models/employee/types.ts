export interface Employee {
  contents: [
    {
      id: string;
      is_active: boolean;
      available_actions: string[];
      name: string;
      username: string;
      email: string;
      image_id: string;
      disable_reason: string;
      enable_reason: string;
      employee_no: string;
      job: {
        id: string;
        is_active: boolean;
        available_actions: string[];
        code: string;
        title: string;
        description: string;
        level: string;
        organization: {
          id: string;
          is_active: boolean;
          available_actions: string[];
          parent_id: string;
          level: number;
          num_children: number;
          is_leaf: boolean;
          code: string;
          name: string;
          description: string;
          location: {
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
          };
          entity: string;
        };
        entity: string;
      };
      organization: {
        id: string;
        is_active: boolean;
        available_actions: string[];
        parent_id: string;
        level: number;
        num_children: number;
        is_leaf: boolean;
        code: string;
        name: string;
        description: string;
        location: {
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
        };
        entity: string;
      };
      location: {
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
      };
      nik: string;
      nkk: string;
      gender: string;
      place_of_birth: string;
      date_of_birth: string;
      blood_type: string;
      mother_name: string;
      religion: string;
      marital_status: string;
      number_of_child: string;
      mobile_no: string;
      npwp: string;
      bpjs: string;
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
      domicile: {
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
      emergency_name: string;
      emergency_relationship: string;
      emergency_phone: string;
      employment_status: string;
      date_of_hire: string;
      date_of_termination: string;
      date_of_permanent: string;
      grade: string;
      manager_id: string;
      educations: Education[];
      account_non_expired: boolean;
      credentials_non_expired: boolean;
      roles: [
        {
          role_id: string;
          id: string;
          code: string;
          name: string;
          description: string;
        },
      ];
      account_non_locked: true;
      entity: "string";
      employee_educations: Education[];
    },
  ];
  total_pages: number;
  total_elements: number;
  current_page: number;
}

export interface Education {
  parent_id?: string;
  education_level: string;
  major: string;
  institution_name: string;
  institution_location: string;
  started_date: string;
  ended_date: string;
  graduation_year: number;
  gpa: number;
  certificate_no: string;
  document_id?: string;
}

export interface EmployeeRequest {
  id: string;
  employee_no: string;
  full_name: string;
  job_id: string;
  organization_id: string;
  location_id: string;
  nik: string;
  nkk: string;
  gender: string;
  place_of_birth: string;
  date_of_birth: string;
  blood_type: string;
  mother_name: string;
  religion: string;
  marital_status: string;
  number_of_child: string;
  mobile_no: string;
  npwp: string;
  bpjs: string;
  main_address: {
    street: string;
    city: string;
    province: string;
    postal_code: string;
    country: string;
    area_id?: string;
  };
  domicile_address: {
    street: string;
    city: string;
    province: string;
    postal_code: string;
    country: string;
    area_id?: string;
  };
  emergency_name: string;
  emergency_relationship: string;
  emergency_phone: string;
  employment_status: string;
  date_of_hire: string;
  date_of_termination: string | null;
  date_of_permanent: string;
  grade: string;
  manager_id: string;
  employee_educations: Education[];
}
