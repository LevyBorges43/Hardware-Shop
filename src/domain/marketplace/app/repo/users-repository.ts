import { UniqueEntityId } from "#src/core/unique-entity-id.ts";
import { User } from "../../enterprise/entities/user.ts";

export interface UsersRepository {
  create(user: User): Promise<User>;
  findByEmail(email: string): Promise<User | null>;
  findById(id: string): Promise<User | null>;
  save(user: User): Promise<User>;
}
