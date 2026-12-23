// src/modules/auth/application/enroll-totp.use-case.ts
import { Injectable } from '@nestjs/common';
import { SupabaseAuthRepository } from '../infrastructure/supabase-auth.repository';

@Injectable()
export class EnrollTotpUseCase {
  constructor(private readonly authRepository: SupabaseAuthRepository) {}
  async execute(accessToken: string, refreshToken: string) {
    return this.authRepository.enrollTotp(accessToken, refreshToken);
  }
}