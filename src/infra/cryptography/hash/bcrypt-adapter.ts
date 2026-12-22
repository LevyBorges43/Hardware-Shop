import type { Bcrypt } from "#src/domain/marketplace/infra/cryptography/bcrypt.ts";
import { compare, hash } from "bcryptjs";

export class BcryptAdapter implements Bcrypt {
  async compare(plain: string, hash: string): Promise<boolean> {
    return compare(plain, hash);
  }

  async hash(password: string, salt: number): Promise<string> {
    return hash(password, salt);
  }
}
