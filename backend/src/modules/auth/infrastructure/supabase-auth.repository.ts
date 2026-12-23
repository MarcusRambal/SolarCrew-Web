// src/modules/auth/infrastructure/supabase-auth.repository.ts
import {
  BadRequestException,
  ForbiddenException,
  HttpException,
  HttpStatus,
  Injectable,
  UnauthorizedException,
} from '@nestjs/common';
import { SupabaseClient } from '@supabase/supabase-js';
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

  private async createUserClient(accessToken: string, refreshToken: string) {
    const client = this.supabase.createAnonClient();

    const { error } = await client.auth.setSession({
      access_token: accessToken,
      refresh_token: refreshToken,
    });

    if (error) {
      throw new UnauthorizedException('Sesión inválida o expirada');
    }

    return client;
  }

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

  async enrollTotp(accessToken: string, refreshToken: string) {
     const client = await this.createUserClient(accessToken, refreshToken);

     const { data, error } = await client.auth.mfa.enroll({
      factorType: 'totp',
      friendlyName: 'SolarCrew Admin',
     });

     if(error){
      if (error.code === 'insufficient_aal') {
        throw new ForbiddenException(
          'Ya existe un factor MFA. Verifícalo primero con /auth/mfa/verify; para añadir otro factor, usa la sesión AAL2 devuelta.',
        );
      }
      throw new BadRequestException('No se pudo iniciar la inscripcion TOTP');
     }

     return {
        factorId: data.id,
        qrcode: data.totp.qr_code,
        secret: data.totp.secret
     };
  }

  async verifyTotpEnrollment(accessToken: string, refreshToken: string,factorId: string, code: string) {
    
    const client = await this.createUserClient(accessToken, refreshToken);

    const { data, error } = await client.auth.mfa.challengeAndVerify({
      factorId,
      code,
    });

    if (error) {
      throw new BadRequestException('Código inválido');
    }

    return { verified: true, aal: data };
  }

  async verifyMfaLogin(accessToken: string, refreshToken: string, code: string): Promise<AuthResponse> {
    const client = await this.createUserClient(accessToken, refreshToken);

    // Obtener el factor TOTP verificado automáticamente
    const { data: factors, error: factorsError } = await client.auth.mfa.listFactors();

    if (factorsError || !factors) {
      throw new BadRequestException('No se pudieron obtener los factores MFA');
    }

    const totpFactor = factors.totp?.find((f) => f.status === 'verified');

    if (!totpFactor) {
      throw new BadRequestException('No hay factor TOTP verificado');
    }

    const { data, error } = await client.auth.mfa.challengeAndVerify({
      factorId: totpFactor.id,
      code,
    });

    if (error || !data) {
      // Registrar intento fallido (AUTH-1.4)
      await this.registerFailedMfaAttempt(client);
      throw new UnauthorizedException('Código inválido');
    }

    // Limpiar intentos fallidos si el código fue correcto
    await this.clearFailedAttempts(client);

    return {
      accessToken: data.access_token,
      refreshToken: data.refresh_token,
      redirectTo: '/admin',
    };
  }

    private async registerFailedMfaAttempt(client: SupabaseClient): Promise<void> {
    const { data: userData } = await client.auth.getUser();
    const email = userData.user?.email?.trim().toLowerCase();
    if (!email) return;

    const attempt = await this.prisma.passwordFailedAttempt.findUnique({
      where: { email },
    });

    const now = Date.now();
    const isRecentAttempt =
      attempt !== null && now - attempt.lastFailedAt.getTime() < FAILURE_RESET_AFTER_MS;

    await this.prisma.passwordFailedAttempt.upsert({
      where: { email },
      update: {
        failedAttempts: isRecentAttempt ? { increment: 1 } : 1,
        lastFailedAt: new Date(),
      },
      create: { email, failedAttempts: 1, lastFailedAt: new Date() },
    });
  }

  private async clearFailedAttempts(client: SupabaseClient): Promise<void> {
    const { data: userData } = await client.auth.getUser();
    const email = userData.user?.email?.trim().toLowerCase();
    if (!email) return;

    await this.prisma.passwordFailedAttempt.deleteMany({ where: { email } });
  }


  async refreshSession(refreshToken: string): Promise<{ accessToken: string; refreshToken: string }> {
    const client = this.supabase.createAnonClient();

    const { data, error } = await client.auth.refreshSession({
      refresh_token: refreshToken,
    });

    if (error || !data.session) {
      throw new UnauthorizedException('Sesión expirada');
    }

    return {
      accessToken: data.session.access_token,
      refreshToken: data.session.refresh_token, 
    };
  }

  async logout(accessToken: string, refreshToken: string, scope: 'local' | 'global' = 'local'): Promise<{ success: true }> {
  const client = await this.createUserClient(accessToken, refreshToken);

  const { error } = await client.auth.signOut({ scope });

  if (error) {
    // Si el token ya estaba revocado o expirado, no es un error crítico
    // pero lo reportamos para que el frontend sepa
    throw new UnauthorizedException('No se pudo cerrar la sesión');
  }

  return { success: true };
}


}