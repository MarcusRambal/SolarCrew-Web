// src/modules/auth/domain/login.dto.ts
import { IsByteLength, IsEmail, IsString, MinLength } from 'class-validator';

export class LoginDto {
    
    @IsEmail()
    email: string;

    @IsString()
    @MinLength(8)
    @IsByteLength(8, 72, { message: 'La contraseña debe tener entre 8 y 72 bytes' })
    password:string;
}