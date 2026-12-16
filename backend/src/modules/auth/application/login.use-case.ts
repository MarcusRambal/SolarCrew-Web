// src/modules/auth/application/login.use-case.ts
import { Injectable } from '@nestjs/common';
import { SupabaseAuthRepository } from '../infrastructure/supabase-auth.repository';
import { LoginDto } from '../domain/login.dto';
import { AuthResponse } from '../domain/auth-response';

@Injectable()
export class LoginUseCase {
  constructor(private readonly authRepository: SupabaseAuthRepository) {}

  async execute(dto: LoginDto): Promise<AuthResponse> {
    return this.authRepository.login(dto);
  }
}