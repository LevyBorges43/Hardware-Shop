import { describe, expect, it } from "vitest";
import { AesGcmSecretCipher } from "./aes-gcm-secret-cipher.ts";

describe("AesGcmSecretCipher", () => {
  const secretKey = "a-super-strong-secret-key-with-more-than-32-chars";

  it("should encrypt and decrypt secrets using AES-256-GCM", () => {
    const cipher = new AesGcmSecretCipher(secretKey);
    const plain = "sk-deepseek-api-key-1234567890";

    const encrypted1 = cipher.encrypt(plain);
    const encrypted2 = cipher.encrypt(plain);

    expect(encrypted1).not.toBe(plain);
    expect(encrypted1).not.toBe(encrypted2); // IV aleatório por cifragem
    expect(cipher.decrypt(encrypted1)).toBe(plain);
    expect(cipher.decrypt(encrypted2)).toBe(plain);
  });

  it("should fail to decrypt tampered ciphertext", () => {
    const cipher = new AesGcmSecretCipher(secretKey);
    const encrypted = cipher.encrypt("sk-secret");
    const [iv, tag, data] = encrypted.split(":");
    const tampered = `${iv}:${tag}:${Buffer.from("tampered").toString("base64")}`;

    expect(() => cipher.decrypt(tampered)).toThrow();
  });

  it("should reject keys shorter than 32 characters", () => {
    expect(() => new AesGcmSecretCipher("short-key")).toThrow();
  });

  it("should produce deterministic case-insensitive HMAC blind indexes separated by context", () => {
    const cipher = new AesGcmSecretCipher(secretKey);

    const h1 = cipher.hash("User@Example.com", "user-email");
    const h2 = cipher.hash("  user@example.com  ", "user-email");
    const hOtherContext = cipher.hash("user@example.com", "other-context");

    expect(h1).toBe(h2);
    expect(h1).toHaveLength(64);
    expect(h1).not.toBe(hOtherContext);
  });
});
