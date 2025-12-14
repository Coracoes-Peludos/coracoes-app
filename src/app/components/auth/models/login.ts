import { PhoneNumber } from "@components/ongs/models/Ong";

export interface LoginDto {
  email: string;
  password: string;
}

export interface LoginResponse {
  token: string;
  user: UserDTO;
}

export interface UserDTO {
  id: string;
  email: string;
  name: string;
  photo?: string;
  ongId?: string;
  ongActive?: boolean;
  permissions: string[];
  phone?: PhoneNumber
}

export interface ForgotPasswordDto {
  email: string;
}

export interface ResetPasswordDto {
  email: string;
  token: string;
  newPassword: string;
}

export interface ValidateResetTokenDto {
  email: string;
  token: string;
}

export interface ValidateResetTokenResponse {
  valid: boolean;
}
