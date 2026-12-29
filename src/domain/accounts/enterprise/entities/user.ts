import { Entity } from "../../../../core/entity.ts";
import { Role } from "../value-objects/role.ts";
import { UniqueEntityId } from "#src/core/unique-entity-id.ts";
import type { Optional } from "#src/core/types/optional.ts";

export interface UserProps {
  id?: UniqueEntityId;
  name: string;
  email: string;
  password: string;
  role: Role;
  createdAt?: Date;
}

export class User extends Entity<UserProps> {
  get name() {
    return this.props.name;
  }

  get email() {
    return this.props.email;
  }

  updateEmail(newEmail: string) {
    this.props.email = newEmail;
  }

  get password() {
    return this.props.password;
  }

  updatePassword(newPassword: string) {
    this.props.password = newPassword;
  }

  public upgradeToSeller() {
    if (!this.props.role.isClient()) {
      throw new Error("Role upgrade is only allowed from Client to Seller.");
    }

    this.props.role = Role.Seller;
  }

  get role() {
    return this.props.role;
  }

  static create(
    props: Optional<UserProps, "createdAt" | "role">,
    id?: UniqueEntityId,
  ) {
    const user = new User(
      {
        ...props,
        createdAt: props.createdAt ?? new Date(),
        role: props.role ?? Role.fromString("client"),
      },
      id,
    );
    return user;
  }
}
