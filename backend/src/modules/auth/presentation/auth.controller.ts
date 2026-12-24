// src/modules/auth/presentation/auth.controller.ts
import {
  Body,
  Controller,
  Headers,
  HttpCode,
  Post,
  UnauthorizedException,
} from '@nestjs/common';
import { ApiBearerAuth, ApiForbiddenResponse, ApiHeader } from '@nestjs/swagger';
import { getSessionTokens } from './session-tokens.helper';
import { EnrollTotpUseCase } from '../application/enrollTotp.user-case';
import { VerifyTotpEnrollmentUseCase } from '../application/verifyTotpEnrollment.use-case';
import { RefreshSessionUseCase } from '../application/refreshSession.use-case';
import { VerifyTotpDto } from '../domain/verify-totp.dto';
import { RefreshSessionDto } from '../domain/refresh-session.dto';
import { LoginDto } from '../domain/login.dto';
import { VerifyMfaLoginDto } from '../domain/verify-mfa-login.dto';
import { LoginUseCase } from '../application/login.use-case';
import { VerifyMfaLoginUseCase } from '../application/verify-mfa-login.use-case';
import { LogoutUseCase } from '../application/logout.use-case';
import { LogoutDto } from '../domain/logout.dto';


@Controller('auth')
export class AuthController {
  constructor(
    private readonly loginUseCase: LoginUseCase, 
    private readonly refreshSessionUseCase:RefreshSessionUseCase,
    private readonly logoutUseCase:LogoutUseCase) {}

  @Post('login')
  @HttpCode(200)
  async login(@Body() dto: LoginDto) {
    return this.loginUseCase.execute(dto);
  }

  @Post('logout')
  @HttpCode(200)
  @ApiBearerAuth()
  @ApiHeader({
    name: 'x-refresh-token',
    description: 'Refresh token retornado por /login/verify',
    required: true,
  })
  async logout(
  @Headers('authorization') auth: string | undefined,
  @Headers('x-refresh-token') refresh: string | undefined,
  @Body() dto: LogoutDto,
  ) {
    const { accessToken, refreshToken } = getSessionTokens(auth, refresh);
  return this.logoutUseCase.execute(accessToken, refreshToken, dto.scope ?? 'local');
}

  @Post('refresh')
  @HttpCode(200)
  async refresh(@Body() dto: RefreshSessionDto) {
    return this.refreshSessionUseCase.execute(dto.refreshToken);
  }
}

@Controller('auth/mfa')
export class AuthMfaController {
  constructor(
    private readonly enrollTotp: EnrollTotpUseCase,
    private readonly verifyTotp: VerifyTotpEnrollmentUseCase,
    private readonly verifyMfaLogin: VerifyMfaLoginUseCase,
  ) {}

  @Post('enroll')
  @ApiBearerAuth()
  @ApiHeader({
    name: 'x-refresh-token',
    description: 'Refresh token retornado por /auth/login',
    required: true,
  })
  @ApiForbiddenResponse({
    description: 'Ya existe un factor MFA y se requiere verificarlo antes de inscribir otro.',
  })
  async enroll(
    @Headers('authorization') auth: string | undefined,
    @Headers('x-refresh-token') refresh: string | undefined,
  ) {
    const { accessToken, refreshToken } = getSessionTokens(auth, refresh);
    return this.enrollTotp.execute(accessToken, refreshToken);
  }

  @Post('verify')
  @ApiBearerAuth()
  @ApiHeader({
    name: 'x-refresh-token',
    description: 'Refresh token retornado por /auth/login',
    required: true,
  })
  async verify(
    @Headers('authorization') auth: string | undefined,
    @Headers('x-refresh-token') refresh: string | undefined,
    @Body() dto: VerifyTotpDto,
  ) {
    const { accessToken, refreshToken } = getSessionTokens(auth, refresh);
    return this.verifyTotp.execute(accessToken, refreshToken, dto.factorId, dto.code);
  }

  @Post('login/verify')
  @HttpCode(200)
  @ApiBearerAuth()
  @ApiHeader({
   name: 'x-refresh-token',
   description: 'Refresh token retornado por /auth/login',
   required: true,
  })
  async verifyLogin(
    @Headers('authorization') auth: string | undefined,
    @Headers('x-refresh-token') refresh: string | undefined,
    @Body() dto: VerifyMfaLoginDto,
  ) {
    const { accessToken, refreshToken } = getSessionTokens(auth, refresh);
    return this.verifyMfaLogin.execute(accessToken, refreshToken, dto.code);
  }
}