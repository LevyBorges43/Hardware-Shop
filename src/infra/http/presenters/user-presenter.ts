import { User } from "#src/domain/marketplace/enterprise/entities/user.ts";

export class UserPresenter {
  static toHTTP(user: User) {
    return {
      name: user.name,
      email: user.email,
      role: user.role.value,
    };
  }
}
