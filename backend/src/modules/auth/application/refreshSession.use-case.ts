// src/modules/auth/application/refreshSession.use-case.ts
import { Injectable } from '@nestjs/common';
import { SupabaseAuthRepository } from '../infrastructure/supabase-auth.repository';

@Injectable()
export class RefreshSessionUseCase {
  constructor(private readonly authRepository: SupabaseAuthRepository) {}

  async execute(refreshToken: string) {
    return this.authRepository.refreshSession(refreshToken);
  }
}