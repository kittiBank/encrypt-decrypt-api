import { Injectable } from '@nestjs/common';
import type { ApiResponse } from './dto/response.dto';

@Injectable()
export class AppService {
  getHello(): string {
    return 'Hello World!';
  }

  getEncryptData(): ApiResponse {
    return {
      successful: true,
      error_code: '',
      data: null,
    };
  }

  getDecryptData(): ApiResponse {
    return {
      successful: true,
      error_code: '',
      data: null,
    };
  }
}
