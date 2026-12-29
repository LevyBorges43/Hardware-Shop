import type { UsersRepository } from "#src/domain/accounts/app/repo/users-repository.ts";
import type { AccountUser, UserGateway } from "#src/domain/catalog/app/gateways/user-gateway.ts";

export class CatalogUsersRepositoryAdapter implements UserGateway {
    private usersRepository: UsersRepository;

    constructor(usersRepository: UsersRepository) {
        this.usersRepository = usersRepository;
    }

    async findById(userId: string): Promise<AccountUser | null> {
        const user = await this.usersRepository.findById(userId);

        if (!user) {
            return null;
        }

        return {
            id: user.id.toString(),
            isSeller: user.role.isSeller(),
        };
    }
}
