import { User } from './user.model';

export interface LoginRequest {
  email: string;
  password: string;
}

export interface RegisterRequest {
  email: string;
  password: string;
  name: string;
  team: string;
}

export interface AuthResponse {
  accessToken: string;
  user: User;
}
