// src/modules/auth/auth.module.ts
import { Module } from '@nestjs/common';
import { AuthController } from './presentation/auth.controller';
import { LoginUseCase } from './application/login.use-case';
import { SupabaseAuthRepository } from './infrastructure/supabase-auth.repository';

@Module({
  controllers: [AuthController],
  providers: [LoginUseCase, SupabaseAuthRepository],
  exports: [],
})
export class AuthModule {}