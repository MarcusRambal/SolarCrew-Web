// src/modules/auth/presentation/session-tokens.helper.ts
import { UnauthorizedException } from '@nestjs/common';

export function getSessionTokens(auth?: string, refresh?: string) {
  const accessToken = auth?.match(/^Bearer\s+(\S+)$/i)?.[1];
  if (!accessToken || !refresh?.trim()) {
    throw new UnauthorizedException(
      'Se requieren Authorization: Bearer <access-token> y x-refresh-token',
    );
  }
  return { accessToken, refreshToken: refresh.trim() };
}