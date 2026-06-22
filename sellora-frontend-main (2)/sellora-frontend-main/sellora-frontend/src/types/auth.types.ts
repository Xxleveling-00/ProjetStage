export type UserRole =
  | "ADMIN"
  | "MANAGER"
  | "CAISSIER";

export interface AuthUser {
  id: number;
  name: string;
  email: string;
  role: UserRole;
  avatar?: string;
}