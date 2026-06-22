export type UserRole =
  | "ADMIN"
  | "MANAGER"
  | "CAISSIER";

export interface User {
  id: number;

  name: string;

  email: string;

  role: UserRole;

  active: boolean;

  avatar: string;

  createdAt: string;
}