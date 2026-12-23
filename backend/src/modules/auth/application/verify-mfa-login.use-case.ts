// src/modules/auth/application/verify-mfa-login.use-case.ts
import { Injectable } from '@nestjs/common';
import { SupabaseAuthRepository } from '../infrastructure/supabase-auth.repository';

@Injectable()
export class VerifyMfaLoginUseCase {
  constructor(private readonly authRepository: SupabaseAuthRepository) {}

  async execute(accessToken: string,refreshToken: string, code: string) {
    return this.authRepository.verifyMfaLogin(accessToken, refreshToken, code);
  }
}