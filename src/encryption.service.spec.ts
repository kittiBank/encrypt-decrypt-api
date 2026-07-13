import { Test, TestingModule } from '@nestjs/testing';
import { EncryptionService } from './encryption.service';

describe('EncryptionService', () => {
  let service: EncryptionService;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [EncryptionService],
    }).compile();

    service = module.get<EncryptionService>(EncryptionService);
  });

  it('should be defined', () => {
    expect(service).toBeDefined();
  });

  // Case: generateAESKey
  describe('generateAESKey', () => {
    it('should generate a 64-character hex string', () => {
      const key = service.generateAESKey();
      expect(key).toHaveLength(64);
      expect(/^[0-9a-f]+$/.test(key)).toBe(true);
    });
  });

  // Case: AES encryption/decryption
  describe('AES encryption/decryption', () => {
    // case encrypt/decrypt successfully
    it('should encrypt and decrypt data correctly', () => {
      const originalData = 'Hello World!';
      const aesKey = service.generateAESKey();

      const encrypted = service.encryptWithAES(originalData, aesKey);
      expect(encrypted).toBeDefined();
      expect(encrypted.length).toBeGreaterThan(0);
      expect(encrypted).not.toBe(originalData);

      const decrypted = service.decryptWithAES(encrypted, aesKey);
      expect(decrypted).toBe(originalData);
    });

    // case empty string
    it('should return empty string when encrypting empty data', () => {
      const aesKey = service.generateAESKey();
      const encrypted = service.encryptWithAES('', aesKey);
      const decrypted = service.decryptWithAES(encrypted, aesKey);
      expect(decrypted).toBe('');
    });

    // case long data
    it('should encrypt and decrypt long data correctly', () => {
      const originalData = 'A'.repeat(2000);
      const aesKey = service.generateAESKey();

      const encrypted = service.encryptWithAES(originalData, aesKey);
      const decrypted = service.decryptWithAES(encrypted, aesKey);

      expect(decrypted).toBe(originalData);
    });

    // case wrong key
    it('should fail to decrypt with wrong key', () => {
      const originalData = 'Secret';
      const aesKey1 = service.generateAESKey();
      const aesKey2 = service.generateAESKey();

      const encrypted = service.encryptWithAES(originalData, aesKey1);
      const decrypted = service.decryptWithAES(encrypted, aesKey2);

      expect(decrypted).not.toBe(originalData);
    });
  });

  describe('RSA encryption/decryption', () => {
    // case encrypt AES key with public key
    it('should encrypt AES key with public key', () => {
      const aesKey = service.generateAESKey();
      const encrypted = service.encryptWithPublicKey(aesKey);

      expect(encrypted).toBeDefined();
      expect(encrypted.length).toBeGreaterThan(0);
      expect(encrypted).not.toBe(aesKey);
    });

    // case decrypt RSA with private key
    it('should decrypt RSA encrypted data with private key', () => {
      const aesKey = service.generateAESKey();
      const encrypted = service.encryptWithPublicKey(aesKey);
      const decrypted = service.decryptWithPrivateKey(encrypted);

      expect(decrypted).toBe(aesKey);
    });

    // case empty string
    it('should handle empty string for RSA', () => {
      const encrypted = service.encryptWithPublicKey('');
      expect(encrypted).toBeDefined();
    });

    // case wrong key
    it('should fail to decrypt with tampered data', () => {
      const aesKey = service.generateAESKey();
      const encrypted = service.encryptWithPublicKey(aesKey);
      const tampered = encrypted.slice(0, -10) + '0000000000';

      expect(() => {
        service.decryptWithPrivateKey(tampered);
      }).toThrow();
    });
  });

  describe('Full hybrid encryption/decryption', () => {
    // case full hybrid encryption
    it('should perform full hybrid encryption and decryption', () => {
      const payload = 'Secret message';

      // Step 1: Generate AES key
      const aesKey = service.generateAESKey();

      // Step 2: Encrypt payload with AES
      const encryptedPayload = service.encryptWithAES(payload, aesKey);

      // Step 3: Encrypt AES key with RSA
      const encryptedAesKey = service.encryptWithPublicKey(aesKey);

      // Step 4: Decrypt AES key with RSA
      const recoveredAesKey = service.decryptWithPrivateKey(encryptedAesKey);

      // Step 5: Decrypt payload with AES
      const decryptedPayload = service.decryptWithAES(
        encryptedPayload,
        recoveredAesKey,
      );

      expect(decryptedPayload).toBe(payload);
    });
  });

  describe('Configuration validation', () => {
    // case public key null
    it('should throw error when public key is not configured', () => {
      const serviceWithoutKey = new EncryptionService();
      // eslint-disable-next-line @typescript-eslint/no-unsafe-member-access
      (serviceWithoutKey as any).publicKey = '';

      expect(() => {
        serviceWithoutKey.encryptWithPublicKey('test');
      }).toThrow('Public key not configured');
    });

    // case private key null
    it('should throw error when private key is not configured', () => {
      const serviceWithoutKey = new EncryptionService();
      // eslint-disable-next-line @typescript-eslint/no-unsafe-member-access
      (serviceWithoutKey as any).privateKey = '';

      expect(() => {
        serviceWithoutKey.decryptWithPrivateKey('test');
      }).toThrow('Private key not configured');
    });
  });
});
