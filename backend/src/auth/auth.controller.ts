import { Controller, Post, Body } from '@nestjs/common';
import { IsEmail, IsString, MinLength } from 'class-validator';
import { AuthService } from './auth.service';

class AuthDto {
  @IsEmail() email: string;
  @IsString() @MinLength(8) password: string;
}

@Controller('api/auth')
export class AuthController {
  constructor(private readonly authService: AuthService) {}

  @Post('register')
  async register(@Body() body: AuthDto) {
    const token = await this.authService.register(body.email, body.password);
    return { token };
  }

  @Post('login')
  async login(@Body() body: AuthDto) {
    const token = await this.authService.login(body.email, body.password);
    return { token };
  }
}
