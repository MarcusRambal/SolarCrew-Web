// src/modules/auth/auth.module.ts
import { Module } from '@nestjs/common';
import { AuthController, AuthMfaController } from './presentation/auth.controller';
import { LoginUseCase } from './application/login.use-case';
import { SupabaseAuthRepository } from './infrastructure/supabase-auth.repository';
import { EnrollTotpUseCase } from './application/enrollTotp.user-case';
import { VerifyTotpEnrollmentUseCase } from './application/verifyTotpEnrollment.use-case';
import {VerifyMfaLoginUseCase } from './application/verify-mfa-login.use-case'
import { RefreshSessionUseCase } from './application/refreshSession.use-case';
import { LogoutUseCase } from './application/logout.use-case';


@Module({
  controllers: [AuthController, AuthMfaController],
  providers: [
    LoginUseCase, 
    SupabaseAuthRepository,
    EnrollTotpUseCase,
    VerifyTotpEnrollmentUseCase,
    VerifyMfaLoginUseCase,
    RefreshSessionUseCase,
    LogoutUseCase
  ],
  exports: [],
})
export class AuthModule {}