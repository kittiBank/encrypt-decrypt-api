# RSA/AES Encryption API

A REST API built with NestJS that implements **hybrid encryption** by combining:

- **AES-256-CBC** for fast payload encryption
- **RSA-2048 OAEP-SHA256** for secure AES key encryption

---

## Tech Stack

| Layer | Technology |
| ------ | ---------- |
| Framework | NestJS |
| Language | TypeScript |
| Encryption | Node.js Crypto (RSA + AES) |
| Validation | class-validator |
| API Docs | Swagger |
| Testing | Jest |

---

## API Endpoints

| Method | Endpoint | Description |
| ------ | -------- | ----------- |
| POST | `/get-encrypt-data` | Encrypt payload |
| POST | `/get-decrypt-data` | Decrypt payload |
| GET | `/api-docs` | Swagger API documentation |

---

## Project Structure

```text
src/
├── app.controller.ts
├── app.service.ts
├── encryption.service.ts
├── dto/
└── ...
```

---

## How to run

### Step 1. Install dependencies

```bash
npm install
```

### Step 2. Configure environment

Create a `.env` file.

```env
PORT=5002
PRIVATE_KEY=...
PUBLIC_KEY=...
```

Generate an RSA key pair using:

https://cryptotools.net/rsagen

### Step 3. Start the application

```bash
npm run start:dev
```

The API will be available at:

```
http://localhost:5002
```

Swagger documentation:

```
http://localhost:5002/api-docs
```

### Step 4. Run tests

```bash
# Run all tests
npm run test

```

---

## Configuration

| Variable | Description |
| -------- | ----------- |
| `PORT` | Server port |
| `PRIVATE_KEY` | RSA private key (PEM format) |
| `PUBLIC_KEY` | RSA public key (PEM format) |

---

## Screenshots

- Encrypt
<img width="500" height="300" alt="image" src="https://github.com/user-attachments/assets/a67b772f-e648-4899-b882-a3ba35c9b1bf" />

- Decrypt
<img width="500" height="300" alt="image" src="https://github.com/user-attachments/assets/d944362c-a20e-43e9-8ff6-833ef60da9aa" />


