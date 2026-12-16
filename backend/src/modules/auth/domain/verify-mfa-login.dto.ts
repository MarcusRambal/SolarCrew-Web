// src/modules/auth/domain/verify-mfa-login.dto.ts
import { IsString, Length } from 'class-validator';

export class VerifyMfaLoginDto {
  @IsString()
  @Length(6, 6)
  code: string;
}