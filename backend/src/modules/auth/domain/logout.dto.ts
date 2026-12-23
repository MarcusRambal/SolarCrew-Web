// src/modules/auth/domain/logout.dto.ts
import { IsIn, IsOptional } from 'class-validator';

export class LogoutDto {
  @IsOptional()
  @IsIn(['local', 'global'])
  scope?: 'local' | 'global';
}