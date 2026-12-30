import {
  createCipheriv,
  createDecipheriv,
  createHash,
  createHmac,
  randomBytes,
} from "node:crypto";
import type { SecretCipher } from "#src/domain/ai-assistant/app/gateways/secret-cipher.ts";

const ALGORITHM = "aes-256-gcm";
const IV_LENGTH = 12;

export interface FieldCipher extends SecretCipher {
  hash(plain: string, context?: string): string;
}

export class AesGcmSecretCipher implements FieldCipher {
  private key: Buffer;

  constructor(secretKey: string) {
    if (!secretKey || secretKey.length < 32) {
      throw new Error(
        "AI_ENCRYPTION_KEY must be at least 32 characters long.",
      );
    }

    this.key = createHash("sha256").update(secretKey).digest();
  }

  encrypt(plain: string): string {
    const iv = randomBytes(IV_LENGTH);
    const cipher = createCipheriv(ALGORITHM, this.key, iv);
    const encrypted = Buffer.concat([
      cipher.update(plain, "utf8"),
      cipher.final(),
    ]);
    const authTag = cipher.getAuthTag();

    return [
      iv.toString("base64"),
      authTag.toString("base64"),
      encrypted.toString("base64"),
    ].join(":");
  }

  decrypt(payload: string): string {
    const parts = payload.split(":");
    if (parts.length !== 3) {
      throw new Error("Invalid encrypted secret format.");
    }

    const [ivB64, authTagB64, encryptedB64] = parts;
    const iv = Buffer.from(ivB64, "base64");
    const authTag = Buffer.from(authTagB64, "base64");
    const encrypted = Buffer.from(encryptedB64, "base64");

    const decipher = createDecipheriv(ALGORITHM, this.key, iv);
    decipher.setAuthTag(authTag);

    const decrypted = Buffer.concat([
      decipher.update(encrypted),
      decipher.final(),
    ]);

    return decrypted.toString("utf8");
  }

  hash(plain: string, context = "default"): string {
    const normalized = plain.trim().toLowerCase();
    return createHmac("sha256", this.key)
      .update(`${context}:${normalized}`)
      .digest("hex");
  }
}
