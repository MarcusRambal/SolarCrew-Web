// src/modules/auth/infrastructure/supabase-auth.repository.ts
import { HttpException, HttpStatus, Injectable, UnauthorizedException } from '@nestjs/common';
import { SupabaseService } from '../../../supabase/supabase.service';
import { PrismaService } from '../../../prisma/prisma.service';
import { LoginDto } from '../domain/login.dto';
import { AuthResponse } from '../domain/auth-response';

//Revisar detalle con los tiempos
const INITIAL_RETRY_DELAY_SECONDS = 10;
const MAX_RETRY_DELAY_SECONDS = 15 * 60;
const FAILURE_RESET_AFTER_MS = 24 * 60 * 60 * 1000;

@Injectable()
export class SupabaseAuthRepository {
  constructor(
    private readonly supabase: SupabaseService,
    private readonly prisma: PrismaService
  ) {}

  async login(dto: LoginDto): Promise<AuthResponse> {
    const email = dto.email.trim().toLowerCase();
    const admin = await this.prisma.adminEmail.findUnique({ where: { email } });

    if (!admin) {
      throw new UnauthorizedException('Credenciales inválidas');
    }

    const attempt = await this.prisma.passwordFailedAttempt.findUnique({
      where: { email },
    });
    const now = Date.now();
    const isRecentAttempt =
      attempt !== null && now - attempt.lastFailedAt.getTime() < FAILURE_RESET_AFTER_MS;

    if (isRecentAttempt && attempt) {
      const delaySeconds = Math.min(
        INITIAL_RETRY_DELAY_SECONDS * 2 ** (attempt.failedAttempts - 1),
        MAX_RETRY_DELAY_SECONDS,
      );
      const elapsedSeconds = (now - attempt.lastFailedAt.getTime()) / 1000;

      if (elapsedSeconds < delaySeconds) {
        throw new HttpException(
          'Por favor espera un momento antes de intentar de nuevo.',
          HttpStatus.TOO_MANY_REQUESTS,
        );
      }
    }

    const client = this.supabase.createAnonClient();
    const { data, error } = await client.auth.signInWithPassword({
      email,
      password: dto.password,
    });

    if (error || !data.session) {
      await this.prisma.passwordFailedAttempt.upsert({
        where: { email },
        update: {
          failedAttempts: isRecentAttempt ? { increment: 1 } : 1,
          lastFailedAt: new Date(),
        },
        create: { email, failedAttempts: 1, lastFailedAt: new Date() },
      });
      throw new UnauthorizedException('Credenciales inválidas');
    }

    await this.prisma.passwordFailedAttempt.deleteMany({
      where: { email },
    });

    const { data: aal } = await client.auth.mfa.getAuthenticatorAssuranceLevel();

    let redirectTo: string;

    //Verificar current aal
    // console.log(aal?.currentLevel)

    if (aal?.currentLevel === 'aal1' && aal?.nextLevel === 'aal2') {
      redirectTo = '/a2f';
    } else if (aal?.nextLevel === 'aal1') {
      redirectTo = '/a2f/setup';
    } else {
      redirectTo = '/admin';
    }

    return {
      accessToken: data.session.access_token,
      refreshToken: data.session.refresh_token,
      redirectTo,
    };
  }
}