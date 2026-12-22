import type { UsersRepository } from "#src/domain/marketplace/app/repo/users-repository.ts";
import { User } from "../../src/domain/marketplace/enterprise/entities/user.ts";

export class InMemoryUsersRepository implements UsersRepository {
  public user: User[] = [];

  async create(user: User): Promise<User> {
    this.user.push(user);
    return user;
  }

  async findByEmail(email: string): Promise<User | null> {
    const user = this.user.find((user) => user.email === email);
    if (!user) {
      return null;
    }
    return user;
  }

  async findById(id: string): Promise<User | null> {
    const user = this.user.find((user) => user.id.toString() === id);
    if (!user) {
      return null;
    }
    return user;
  }

  async save(user: User): Promise<User> {
    const userIndex = this.user.findIndex((u) => u.id === user.id);

    if (userIndex >= 0) {
      this.user[userIndex] = user;
    }

    return user;
  }
}
