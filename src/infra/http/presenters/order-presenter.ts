import { Order } from "#src/domain/payment/enterprise/entities/order.ts";

export class OrderPresenter {
  static toHTTP(order: Order) {
    return {
      id: order.id.toString(),
      sellerId: order.sellerId.toString(),
      status: order.status,
      totalValue: order.totalValue,
      createdAt: order.createdAt?.toISOString(),
      items: order.items.map((item) => ({
        id: item.id.toString(),
        productId: item.productId.toString(),
        productName: item.productName,
        quantity: item.quantity,
        price: item.price,
      })),
    };
  }
}
