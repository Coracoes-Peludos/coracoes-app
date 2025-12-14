export enum UserPermission {
  ADMIN = 'ADMIN',
  ONG = 'ONG',
  ADOTANTE = 'ADOTANTE',
  GESTOR_ONG = 'GESTOR_ONG',
  USUARIO_COMUM = 'USUARIO_COMUM',
}

export interface User {
  id: string;
  name: string;
  email: string;
  permissions: string[]; // Agora é um array de strings
  ongId?: string; // Novo campo
  ongName?: string; // Novo campo
  profilePictureUrl?: string; // Novo campo
  isActive?: boolean; // Usar este campo em vez de 'status'
  createdAt?: string; // Data no formato ISO
  updatedAt?: string; // Data no formato ISO
  phoneNumber?: string;
  isWhatsapp?: boolean;
}

export interface CreateUserRequest {
  name: string;
  email: string;
  password?: string;
  permissions: UserPermission[];
  ongId?: string;
  phoneNumber?: string;
  isWhatsapp: boolean;
  isActive: boolean;
  sendWelcomeEmail: boolean;
}

export interface UpdateUserRequest {
  id: string;
  name: string;
  email: string;
  permissions: UserPermission[];
  ongId?: string;
  phoneNumber?: string;
  isWhatsapp: boolean;
  isActive: boolean;
}

export interface UserFilter {
  search?: string;
  permissions?: UserPermission[];
  ongId?: string;
  isActive?: boolean;
  page: number;
  pageSize: number;
  sortBy: string;
  sortDescending: boolean;
}

export interface UserListResponse {
  users: User[];
  totalCount: number;
  page: number;
  totalPages: number;
}
