import { UniqueEntityId } from "../unique-entity-id.ts";

export interface DomainEvent {
    ocurredAt: Date
    getAggregateId(): UniqueEntityId
}
