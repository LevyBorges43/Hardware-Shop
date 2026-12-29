import type { AccountUser, UserGateway } from "#src/domain/catalog/app/gateways/user-gateway.ts";

export class InMemoryCatalogUserGateway implements UserGateway {
    public users: AccountUser[] = [];

    async findById(userId: string): Promise<AccountUser | null> {
        const user = this.users.find((item) => item.id === userId);

        if (!user) {
            return null;
        }

        return user;
    }
}
