import type { SecretCipher } from "#src/domain/ai-assistant/app/gateways/secret-cipher.ts";

export class FakeSecretCipher implements SecretCipher {
  encrypt(plain: string): string {
    return `enc::${Buffer.from(plain, "utf8").toString("base64")}`;
  }

  decrypt(cipher: string): string {
    if (!cipher.startsWith("enc::")) {
      throw new Error("Invalid fake ciphertext");
    }

    return Buffer.from(cipher.slice(5), "base64").toString("utf8");
  }
}
