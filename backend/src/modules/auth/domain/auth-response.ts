// src/modules/auth/domain/auth-response.ts
export interface AuthResponse {
    accessToken: string;
    refreshToken: string;
    redirectTo: string;
}

