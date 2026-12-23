// src/modules/auth/application/verify-totp-enrollment.use-case.ts
import { Injectable } from '@nestjs/common';
import { SupabaseAuthRepository } from '../infrastructure/supabase-auth.repository';

@Injectable()
export class VerifyTotpEnrollmentUseCase {
  constructor(private readonly authRepository: SupabaseAuthRepository) {}
  async execute(accessToken: string, refreshToken: string, factorId: string, code: string) {
    return this.authRepository.verifyTotpEnrollment(accessToken, refreshToken, factorId, code);
  }
}