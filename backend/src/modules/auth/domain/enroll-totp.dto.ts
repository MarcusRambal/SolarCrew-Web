// src/modules/auth/domain/enroll-totp.dto.ts
import { IsString, Length } from 'class-validator';

export class EnrollTotpDto {
  @IsString()
  @Length(6, 6)
  code: string;
}