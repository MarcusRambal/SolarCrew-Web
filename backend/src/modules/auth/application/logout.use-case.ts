// src/modules/auth/application/logout.use-case.ts
import { Injectable } from '@nestjs/common';
import { SupabaseAuthRepository } from '../infrastructure/supabase-auth.repository';

@Injectable()
export class LogoutUseCase {
  constructor(private readonly authRepository: SupabaseAuthRepository) {}

  async execute(
    accessToken: string,
    refreshToken: string,
    scope: 'local' | 'global' = 'local',
  ) {
    return this.authRepository.logout(accessToken, refreshToken, scope);
  }
}