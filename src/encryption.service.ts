import { Injectable } from '@nestjs/common';
import * as crypto from 'crypto';
import * as CryptoJS from 'crypto-js';

@Injectable()
export class EncryptionService {
  private privateKey: string;
  private publicKey: string;

  constructor() {
    this.privateKey = process.env.PRIVATE_KEY || '';
    this.publicKey = process.env.PUBLIC_KEY || '';
  }

  // Generate random AES key (256-bit)
  generateAESKey(): string {
    return crypto.randomBytes(32).toString('hex');
  }

  // Encrypt data with AES key
  encryptWithAES(data: string, aesKey: string): string {
    // eslint-disable-next-line @typescript-eslint/no-unsafe-call, @typescript-eslint/no-unsafe-member-access
    const encrypted = CryptoJS.AES.encrypt(data, aesKey).toString() as string;
    return encrypted;
  }

  // Decrypt data with AES key
  decryptWithAES(encryptedData: string, aesKey: string): string {
    // eslint-disable-next-line @typescript-eslint/no-unsafe-call, @typescript-eslint/no-unsafe-member-access
    const decrypted = CryptoJS.AES.decrypt(encryptedData, aesKey).toString(
      // eslint-disable-next-line @typescript-eslint/no-unsafe-member-access
      CryptoJS.enc.Utf8,
    ) as string;
    return decrypted;
  }

  // Encrypt data with public key (RSA)
  encryptWithPublicKey(data: string): string {
    if (!this.publicKey) {
      throw new Error('Public key not configured');
    }
    // Convert hex string back to bytes if needed
    const buffer =
      data.length === 64 ? Buffer.from(data, 'hex') : Buffer.from(data);
    const encrypted = crypto.publicEncrypt(
      {
        key: this.publicKey,
        padding: crypto.constants.RSA_PKCS1_OAEP_PADDING,
        oaepHash: 'sha256',
      },
      buffer,
    );
    return encrypted.toString('hex');
  }

  // Decrypt data with private key (RSA)
  decryptWithPrivateKey(encryptedData: string): string {
    if (!this.privateKey) {
      throw new Error('Private key not configured');
    }
    const decrypted = crypto.privateDecrypt(
      {
        key: this.privateKey,
        padding: crypto.constants.RSA_PKCS1_OAEP_PADDING,
        oaepHash: 'sha256',
      },
      Buffer.from(encryptedData, 'hex'),
    );
    return decrypted.toString('hex');
  }
}
