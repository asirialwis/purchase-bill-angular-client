/**
 * Login request payload sent to POST /api/Auth/login
 */
export interface LoginRequest {
  username: string;
  password: string;
}

/**
 * Login response from the backend
 */
export interface LoginResponse {
  message: string;
  token: string;
}
