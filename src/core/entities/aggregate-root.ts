import { Entity } from "../entity.ts";
import type { DomainEvent } from "../events/domain-event.ts";
import { DomainEvents } from "../events/domain-events.ts";

export abstract class AggregateRoot<Props> extends Entity<Props> {
    private _domainEvents: DomainEvent[] = []

    get domainEvents(): DomainEvent[] {
        return this._domainEvents
    }

    protected addDomainEvent(event: DomainEvent) {
        this._domainEvents.push(event)
        DomainEvents.markAggregateForDispatch(this)
    }

    public clearEvents(): void {
        this._domainEvents = []
    }

}