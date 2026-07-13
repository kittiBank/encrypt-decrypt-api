import { Test, TestingModule } from '@nestjs/testing';
import { INestApplication, ValidationPipe } from '@nestjs/common';
import request from 'supertest';
import { App } from 'supertest/types';
import { AppModule } from './../src/app.module';

describe('Encrypt-Decrypt API (e2e)', () => {
  let app: INestApplication<App>;

  beforeEach(async () => {
    const moduleFixture: TestingModule = await Test.createTestingModule({
      imports: [AppModule],
    }).compile();

    app = moduleFixture.createNestApplication();
    app.useGlobalPipes(new ValidationPipe());
    await app.init();
  });

  afterEach(async () => {
    await app.close();
  });

  describe('GET / (root)', () => {
    it('should return "Hello World!"', () => {
      return request(app.getHttpServer())
        .get('/')
        .expect(200)
        .expect('Hello World!');
    });
  });

  describe('POST /get-encrypt-data', () => {
    it('should encrypt payload successfully', () => {
      return request(app.getHttpServer())
        .post('/get-encrypt-data')
        .send({ payload: 'test message' })
        .expect(201)
        .expect((res) => {
          expect(res.body.successful).toBe(true);
          expect(res.body.error_code).toBe('');
          expect(res.body.data).toBeDefined();
          expect(res.body.data.data1).toBeDefined();
          expect(res.body.data.data2).toBeDefined();
          expect(typeof res.body.data.data1).toBe('string');
          expect(typeof res.body.data.data2).toBe('string');
        });
    });

    it('should reject empty payload', () => {
      return request(app.getHttpServer())
        .post('/get-encrypt-data')
        .send({ payload: '' })
        .expect(201)
        .expect((res) => {
          expect(res.body.successful).toBe(false);
          expect(res.body.error_code).toContain('Payload is required');
          expect(res.body.data).toBeNull();
        });
    });

    it('should reject payload exceeding 2000 characters', () => {
      const longPayload = 'A'.repeat(2001);
      return request(app.getHttpServer())
        .post('/get-encrypt-data')
        .send({ payload: longPayload })
        .expect(201)
        .expect((res) => {
          expect(res.body.successful).toBe(false);
          expect(res.body.error_code).toContain('2000 characters');
          expect(res.body.data).toBeNull();
        });
    });

    it('should accept payload with exactly 2000 characters', () => {
      const maxPayload = 'A'.repeat(2000);
      return request(app.getHttpServer())
        .post('/get-encrypt-data')
        .send({ payload: maxPayload })
        .expect(201)
        .expect((res) => {
          expect(res.body.successful).toBe(true);
          expect(res.body.error_code).toBe('');
          expect(res.body.data).toBeDefined();
        });
    });

    it('should handle special characters', () => {
      const payload = 'Test!@#$%^&*()_+-=[]{}|;:,.<>?';
      return request(app.getHttpServer())
        .post('/get-encrypt-data')
        .send({ payload })
        .expect(201)
        .expect((res) => {
          expect(res.body.successful).toBe(true);
          expect(res.body.data).toBeDefined();
        });
    });

    it('should reject missing payload', () => {
      return request(app.getHttpServer())
        .post('/get-encrypt-data')
        .send({})
        .expect(400);
    });
  });

  describe('POST /get-decrypt-data', () => {
    let encryptedData1: string;
    let encryptedData2: string;

    beforeEach(async () => {
      // Encrypt a message first for decryption tests
      const res = await request(app.getHttpServer())
        .post('/get-encrypt-data')
        .send({ payload: 'test decrypt message' });

      encryptedData1 = res.body.data.data1;
      encryptedData2 = res.body.data.data2;
    });

    it('should decrypt data successfully', () => {
      return request(app.getHttpServer())
        .post('/get-decrypt-data')
        .send({
          data1: encryptedData1,
          data2: encryptedData2,
        })
        .expect(201)
        .expect((res) => {
          expect(res.body.successful).toBe(true);
          expect(res.body.error_code).toBe('');
          expect(res.body.data).toBeDefined();
          expect(res.body.data.payload).toBe('test decrypt message');
        });
    });

    it('should reject missing data1', () => {
      return request(app.getHttpServer())
        .post('/get-decrypt-data')
        .send({
          data1: '',
          data2: encryptedData2,
        })
        .expect(201)
        .expect((res) => {
          expect(res.body.successful).toBe(false);
          expect(res.body.error_code).toContain('required');
          expect(res.body.data).toBeNull();
        });
    });

    it('should reject missing data2', () => {
      return request(app.getHttpServer())
        .post('/get-decrypt-data')
        .send({
          data1: encryptedData1,
          data2: '',
        })
        .expect(201)
        .expect((res) => {
          expect(res.body.successful).toBe(false);
          expect(res.body.error_code).toContain('required');
          expect(res.body.data).toBeNull();
        });
    });

    it('should reject invalid RSA encrypted data', () => {
      return request(app.getHttpServer())
        .post('/get-decrypt-data')
        .send({
          data1: 'invalid-hex',
          data2: 'U2FsdGVkX1+=',
        })
        .expect(201)
        .expect((res) => {
          expect(res.body.successful).toBe(false);
          expect(res.body.error_code).toBeDefined();
          expect(res.body.data).toBeNull();
        });
    });

    it('should reject missing data1 and data2', () => {
      return request(app.getHttpServer())
        .post('/get-decrypt-data')
        .send({})
        .expect(400);
    });
  });

  describe('Full Roundtrip (Encrypt then Decrypt)', () => {
    it('should successfully encrypt and decrypt message', async () => {
      const originalMessage = 'Hello World!';

      // Step 1: Encrypt
      const encryptRes = await request(app.getHttpServer())
        .post('/get-encrypt-data')
        .send({ payload: originalMessage })
        .expect(201);

      expect(encryptRes.body.successful).toBe(true);
      const { data1, data2 } = encryptRes.body.data;

      // Step 2: Decrypt
      const decryptRes = await request(app.getHttpServer())
        .post('/get-decrypt-data')
        .send({ data1, data2 })
        .expect(201);

      expect(decryptRes.body.successful).toBe(true);
      expect(decryptRes.body.data.payload).toBe(originalMessage);
    });

    it('should handle multiple messages in sequence', async () => {
      const messages = ['msg1', 'msg2', 'msg3', 'A'.repeat(500)];

      for (const message of messages) {
        // Encrypt
        const encryptRes = await request(app.getHttpServer())
          .post('/get-encrypt-data')
          .send({ payload: message })
          .expect(201);

        const { data1, data2 } = encryptRes.body.data;

        // Decrypt
        const decryptRes = await request(app.getHttpServer())
          .post('/get-decrypt-data')
          .send({ data1, data2 })
          .expect(201);

        expect(decryptRes.body.data.payload).toBe(message);
      }
    });

    it('should fail if encrypted data is modified', async () => {
      const originalMessage = 'sensitive data';

      // Encrypt
      const encryptRes = await request(app.getHttpServer())
        .post('/get-encrypt-data')
        .send({ payload: originalMessage })
        .expect(201);

      let { data1, data2 } = encryptRes.body.data;

      // Modify encrypted data
      data1 = data1.slice(0, -2) + 'XX';

      // Try to decrypt - should fail
      const decryptRes = await request(app.getHttpServer())
        .post('/get-decrypt-data')
        .send({ data1, data2 })
        .expect(201);

      expect(decryptRes.body.successful).toBe(false);
    });
  });

  describe('API Response Format', () => {
    it('successful response should have correct structure', () => {
      return request(app.getHttpServer())
        .post('/get-encrypt-data')
        .send({ payload: 'test' })
        .expect(201)
        .expect((res) => {
          expect(res.body).toHaveProperty('successful');
          expect(res.body).toHaveProperty('error_code');
          expect(res.body).toHaveProperty('data');
          expect(typeof res.body.successful).toBe('boolean');
          expect(typeof res.body.error_code).toBe('string');
        });
    });

    it('error response should have correct structure', () => {
      return request(app.getHttpServer())
        .post('/get-encrypt-data')
        .send({ payload: '' })
        .expect(201)
        .expect((res) => {
          expect(res.body).toHaveProperty('successful');
          expect(res.body).toHaveProperty('error_code');
          expect(res.body).toHaveProperty('data');
          expect(res.body.successful).toBe(false);
          expect(res.body.data).toBeNull();
        });
    });
  });
});
