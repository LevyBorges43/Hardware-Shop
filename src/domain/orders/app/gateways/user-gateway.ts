export interface AccountUser {
    id: string;
    isSeller: boolean;
}

export interface UserGateway {
    findById(userId: string): Promise<AccountUser | null>;
}
