import { Injectable, BadRequestException } from '@nestjs/common';
import { EncryptionService } from './encryption.service';

@Injectable()
export class AppService {
  constructor(private encryptionService: EncryptionService) {}

  getHello(): string {
    return 'Hello World!';
  }

  // Function: endcryptData
  encryptData(payload: string): any {
    try {
      // Step 1: Validate payload
      if (!payload || payload.trim().length === 0) {
        throw new BadRequestException('Payload is required');
      }
      if (payload.length > 2000) {
        throw new BadRequestException(
          'Payload must not exceed 2000 characters',
        );
      }

      // Step 2: Generate random AES key (256-bit)
      const aesKey = this.encryptionService.generateAESKey();

      // Step 3: Encrypt payload with AES key
      const data2 = this.encryptionService.encryptWithAES(payload, aesKey);

      // Step 4: Encrypt AES key with public key (RSA)
      const data1 = this.encryptionService.encryptWithPublicKey(aesKey);

      // Step 5: Return encrypted data
      return {
        successful: true,
        error_code: '',
        data: {
          data1,
          data2,
        },
      };
    } catch (error) {
      return {
        successful: false,
        error_code: error instanceof Error ? error.message : 'Unknown error',
        data: null,
      };
    }
  }

  // Function: decryptData
  decryptData(data1: string, data2: string): any {
    try {
      // Validate inputs
      if (!data1 || !data2) {
        throw new BadRequestException('data1 and data2 are required');
      }

      // Step 1: Decrypt data1 with private key to get AES key
      const aesKey = this.encryptionService.decryptWithPrivateKey(data1);

      // Step 2: Decrypt data2 with AES key to get original payload
      const payload = this.encryptionService.decryptWithAES(data2, aesKey);

      // Step 3: Return decrypted payload
      return {
        successful: true,
        error_code: '',
        data: {
          payload,
        },
      };
    } catch (error) {
      return {
        successful: false,
        error_code: error instanceof Error ? error.message : 'Unknown error',
        data: null,
      };
    }
  }
}
