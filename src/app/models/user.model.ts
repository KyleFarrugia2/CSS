export interface User {
  email: string;
  role: 'Salesperson' | 'Store Manager' | 'System Admin';
  token?: string;
}

export interface LoginRequest {
  email: string;
  password: string;
}

export interface LoginResponse {
  token: string;
  user: {
    email: string;
    role: 'Salesperson' | 'Store Manager' | 'System Admin';
  };
}






