export interface SecretCipher {
  encrypt(plain: string): string;
  decrypt(cipher: string): string;
}
