import { Controller, Get, Post, Body } from '@nestjs/common';
import { AppService } from './app.service';
import { GetEncryptDataDto } from './dto/get-encrypt-data.dto';
import { GetDecryptDataDto } from './dto/get-decrypt-data.dto';
import type { ApiResponse } from './dto/response.dto';

@Controller()
export class AppController {
  constructor(private readonly appService: AppService) {}

  @Get()
  getHello(): string {
    return this.appService.getHello();
  }

  @Post('get-encrypt-data')
  // eslint-disable-next-line @typescript-eslint/no-unused-vars
  getEncryptData(@Body() _body: GetEncryptDataDto): ApiResponse {
    return this.appService.getEncryptData();
  }

  @Post('get-decrypt-data')
  // eslint-disable-next-line @typescript-eslint/no-unused-vars
  getDecryptData(@Body() _body: GetDecryptDataDto): ApiResponse {
    return this.appService.getDecryptData();
  }
}
