/* eslint-disable @typescript-eslint/no-unsafe-assignment, @typescript-eslint/no-unsafe-member-access */
import { Test, TestingModule } from '@nestjs/testing';
import { AppController } from './app.controller';
import { AppService } from './app.service';
import { EncryptionService } from './encryption.service';

describe('AppController', () => {
  let appController: AppController;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      controllers: [AppController],
      providers: [AppService, EncryptionService],
    }).compile();

    appController = module.get<AppController>(AppController);
  });

  describe('POST /get-encrypt-data', () => {
    it('should encrypt payload successfully', () => {
      const result = appController.getEncryptData({
        payload: 'test message',
      });

      expect(result.successful).toBe(true);
      expect(result.error_code).toBe('');
      expect(result.data).toBeDefined();
      expect(result.data.data1).toBeDefined();
      expect(result.data.data2).toBeDefined();
    });

    it('should reject empty payload', () => {
      const result = appController.getEncryptData({ payload: '' });

      expect(result.successful).toBe(false);
      expect(result.error_code).toContain('required');
      expect(result.data).toBeNull();
    });

    it('should reject payload exceeding 2000 characters', () => {
      const longPayload = 'A'.repeat(2001);
      const result = appController.getEncryptData({ payload: longPayload });

      expect(result.successful).toBe(false);
      expect(result.error_code).toContain('2000');
      expect(result.data).toBeNull();
    });
  });

  describe('POST /get-decrypt-data', () => {
    let encryptedData1: string;
    let encryptedData2: string;

    beforeEach(() => {
      const encryptResult = appController.getEncryptData({
        payload: 'test message',
      });
      encryptedData1 = encryptResult.data.data1;
      encryptedData2 = encryptResult.data.data2;
    });

    it('should decrypt data successfully', () => {
      const result = appController.getDecryptData({
        data1: encryptedData1,
        data2: encryptedData2,
      });

      expect(result.successful).toBe(true);
      expect(result.error_code).toBe('');
      expect(result.data).toBeDefined();
      expect(result.data.payload).toBe('test message');
    });

    it('should reject null/empty data1', () => {
      const result = appController.getDecryptData({
        data1: '',
        data2: encryptedData2,
      });

      expect(result.successful).toBe(false);
      expect(result.error_code).toContain('required');
      expect(result.data).toBeNull();
    });

    it('should reject null/empty data2', () => {
      const result = appController.getDecryptData({
        data1: encryptedData1,
        data2: '',
      });

      expect(result.successful).toBe(false);
      expect(result.error_code).toContain('required');
      expect(result.data).toBeNull();
    });

    it('should reject invalid encrypted data (wrong key)', () => {
      const result = appController.getDecryptData({
        data1: 'invalid-hex-key',
        data2: 'invalid-encrypted-data',
      });

      expect(result.successful).toBe(false);
      expect(result.error_code).toBeDefined();
      expect(result.data).toBeNull();
    });
  });
});
