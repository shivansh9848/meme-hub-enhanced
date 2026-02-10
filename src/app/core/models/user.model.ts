export interface User {
  id: number;
  email: string;
  name: string;
  role: 'user' | 'admin';
  team: string;
  avatar: string;
}

export interface UserWithPassword extends User {
  password: string;
}
