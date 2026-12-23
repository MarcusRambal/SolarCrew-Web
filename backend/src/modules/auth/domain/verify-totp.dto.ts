// src/modules/auth/domain/verify-totp.dto.ts
import { IsString, Length } from 'class-validator';

export class VerifyTotpDto {
  @IsString()
  factorId: string;

  @IsString()
  @Length(6, 6)
  code: string;
}