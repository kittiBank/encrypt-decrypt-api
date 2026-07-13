import { Controller, Get, Post, Body } from '@nestjs/common';
import {
  ApiOperation,
  ApiResponse as ApiResponseDecorator,
} from '@nestjs/swagger';
import { AppService } from './app.service';
import { GetEncryptDataDto } from './dto/get-encrypt-data.dto';
import { GetDecryptDataDto } from './dto/get-decrypt-data.dto';

@Controller()
export class AppController {
  constructor(private readonly appService: AppService) {}

  @Get()
  getHello(): string {
    return this.appService.getHello();
  }

  // Encrypt endpoint
  @Post('get-encrypt-data')
  @ApiOperation({ summary: 'Encrypt payload with AES and RSA' })
  @ApiResponseDecorator({
    status: 200,
    description: 'Encryption successful',
  })
  getEncryptData(@Body() body: GetEncryptDataDto): any {
    return this.appService.encryptData(body.payload);
  }

  // Decrypt endpoint
  @Post('get-decrypt-data')
  @ApiOperation({ summary: 'Decrypt payload with AES and RSA' })
  @ApiResponseDecorator({
    status: 200,
    description: 'Decryption successful',
  })
  getDecryptData(@Body() body: GetDecryptDataDto): any {
    return this.appService.decryptData(body.data1, body.data2);
  }
}
