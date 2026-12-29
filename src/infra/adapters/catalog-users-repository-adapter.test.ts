import { beforeEach, describe, expect, it } from "vitest";
import { Role } from "#src/domain/accounts/enterprise/value-objects/role.ts";
import { makeUser } from "#test/factories/makeUser.ts";
import { InMemoryUsersRepository } from "#test/repo/in-memory-users-repository.ts";
import { CatalogUsersRepositoryAdapter } from "./catalog-users-repository-adapter.ts";

let inMemoryUsersRepository: InMemoryUsersRepository;
let sut: CatalogUsersRepositoryAdapter;

describe('Catalog Users Repository Adapter', () => {
    beforeEach(() => {
        inMemoryUsersRepository = new InMemoryUsersRepository();
        sut = new CatalogUsersRepositoryAdapter(inMemoryUsersRepository);
    });

    it('should adapt a seller user into an AccountUser DTO', async () => {
        const seller = await makeUser({
            role: Role.fromString('seller'),
        });

        await inMemoryUsersRepository.create(seller);

        const result = await sut.findById(seller.id.toString());

        expect(result).toEqual({
            id: seller.id.toString(),
            isSeller: true,
        });
    });

    it('should adapt a client user into an AccountUser DTO', async () => {
        const client = await makeUser({
            role: Role.fromString('client'),
        });

        await inMemoryUsersRepository.create(client);

        const result = await sut.findById(client.id.toString());

        expect(result).toEqual({
            id: client.id.toString(),
            isSeller: false,
        });
    });

    it('should return null when user does not exist', async () => {
        const result = await sut.findById('non-existent-id');

        expect(result).toBeNull();
    });
});
