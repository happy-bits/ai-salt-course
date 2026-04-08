export interface User {
  id: number;
  name: string;
  email: string;
  role: "admin" | "user" | "moderator";
  status: "active" | "inactive" | "banned";
  createdAt: string;
}

export interface CreateUserInput {
  name: string;
  email: string;
  role: "admin" | "user" | "moderator";
  status?: "active" | "inactive" | "banned";
}

export interface UpdateUserInput {
  name?: string;
  email?: string;
  role?: "admin" | "user" | "moderator";
  status?: "active" | "inactive" | "banned";
}

export interface PaginatedResult<T> {
  data: T[];
  total: number;
  page: number;
  limit: number;
  totalPages: number;
}

export interface UserFilters {
  status?: string;
  role?: string;
  search?: string;
  page?: number;
  limit?: number;
  sortBy?: string;
  sortOrder?: "asc" | "desc";
}
