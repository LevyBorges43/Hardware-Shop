import { Order } from "../../enterprise/entities/order.ts"

export interface OrderRepository {
    create(order: Order): Promise<void>
    save(order: Order): Promise<void>
    cancelIfPending(id: string): Promise<boolean>
    findById(id: string): Promise<Order | null>
    findManyOrdersByClientId(clientId: string): Promise<Order[] | null>
    findManyPendingOrdersByProductIds(productIds: string[]): Promise<Order[]>
    findManyConfirmedOrdersByProductIds(productIds: string[]): Promise<Order[]>
    findManyConfirmedOrdersBySellerId(sellerId: string): Promise<Order[]>
    findManyPendingOrdersBySellerId(sellerId: string): Promise<Order[]>
}