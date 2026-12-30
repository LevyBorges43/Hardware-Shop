export class Role {
  static readonly Client = new Role("Client");
  static readonly Seller = new Role("Seller");
  static readonly Admin = new Role("Admin");

  public readonly value: string;

  private constructor(value: string) {
    this.value = value;
    Object.freeze(this);
  }

  public isSeller(): boolean {
    return this.value === Role.Seller.value;
  }

  public isClient(): boolean {
    return this.value === Role.Client.value;
  }

  public isAdmin(): boolean {
    return this.value === Role.Admin.value;
  }

  public static fromString(roleReceived: string) {
    const role = roleReceived.toLowerCase();
    if (role === "client") {
      return new Role(Role.Client.value);
    }
    if (role === "seller") {
      return new Role(Role.Seller.value);
    }
    if (role === "admin") {
      return new Role(Role.Admin.value);
    } else {
      throw new Error(`Invalid role ${roleReceived}`);
    }
  }
}
