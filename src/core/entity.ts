import { UniqueEntityId } from "./unique-entity-id.ts";

export class Entity<Props> {
    private _id: UniqueEntityId
    protected props: Props

    get id() {
        return this._id
    }

    constructor(props: Props, id?: UniqueEntityId) {
        this.props = props
        this._id = id ?? new UniqueEntityId(id)
    }

    public equals(entity: Entity<any>) {
        if (entity === this) {
            return true
        }

        if (entity.id === this._id) {
            return true
        }

        return false

    }

}