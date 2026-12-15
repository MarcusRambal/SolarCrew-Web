// src/modules/auth/presentation/auth.controller.ts
import { Body, Controller, HttpCode, Post } from '@nestjs/common';
import { LoginDto } from '../domain/login.dto';
import { LoginUseCase } from '../application/login.use-case';

@Controller('auth')
export class AuthController {
  constructor(private readonly loginUseCase: LoginUseCase) {}

  @Post('login')
  @HttpCode(200)
  async login(@Body() dto: LoginDto) {
    return this.loginUseCase.execute(dto);
  }
}