import { Division } from "@/features/division/data/types/division.type";

export interface EmployeeUser {
  id: string;
  name: string;
  email: string;
  email_verified_at: string | null;
  role: "admin" | "employee" | string;
  is_active: boolean;
  created_at: string;
  updated_at: string;
}

export interface Employee {
  id: string;
  user_id: number;
  division_id: string | null;
  employee_code: string;
  position: string | null;
  phone: string | null;
  avatar: string | null;
  join_date: string | null;
  created_at: string;
  updated_at: string;
  user: EmployeeUser;
  division: Division | null;
}

export interface EmployeePaginatedResponse {
  current_page: number;
  data: Employee[];
  first_page_url: string | null;
  from: number | null;
  last_page: number;
  last_page_url: string | null;
  per_page: number;
  to: number | null;
  total: number;
}

export interface CreateEmployeeRequest {
  name: string;
  email: string;
  password: string;
  role: "" | "admin" | "employee";
  division_id?: string | null;
  position?: string | null;
  phone?: string | null;
  avatar?: File | null;
  join_date?: string | null;
  is_active: boolean;
}

export interface UpdateEmployeeRequest {
  name?: string;
  email?: string;
  password?: string | null;
  role?: "" | "admin" | "employee";
  division_id?: string | null;
  employee_code?: string;
  position?: string | null;
  phone?: string | null;
  avatar?: File | null;
  join_date?: string | null;
  is_active: boolean;
}

export type EmployeeStatus = "all" | "active" | "inactive";

export type EmployeeRole = "all" | "admin" | "employee";

export interface EmployeeQueryParams {
  [key: string]: string | number | boolean | null | undefined;
  search?: string;
  status?: EmployeeStatus;
  role?: EmployeeRole;
  division_id?: string;
  page?: number;
  per_page?: number;
}