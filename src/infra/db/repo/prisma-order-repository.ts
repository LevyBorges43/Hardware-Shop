import { DomainEvents } from "#src/core/events/domain-events.ts";
import type { OrderRepository } from "#src/domain/orders/app/repo/order-repository.ts";
import { Order } from "#src/domain/orders/enterprise/entities/order.ts";
import { db } from "../libs/prisma.ts";
import { PrismaOrderMapper } from "../mappers/prisma-order-mapper.ts";
import { OutboxEventMapper } from "../outbox/outbox-event-mapper.ts";
import { outboxRelay } from "../outbox/outbox-relay.ts";

export class PrismaOrderRepository implements OrderRepository {
  async create(order: Order): Promise<void> {
    const data = PrismaOrderMapper.toPrisma(order);
    const hasEvents = order.domainEvents.length > 0;

    await db.$transaction(async (tx) => {
      await tx.order.create({
        data: {
          ...data,
          items: {
            create: order.items.map((item) => ({
              id: item.id.toString(),
              clientId: item.clientId.toString(),
              productId: item.productId.toString(),
              productName: item.productName,
              quantity: item.quantity,
              price: item.price,
            })),
          },
        },
      });

      for (const event of order.domainEvents) {
        const outboxData = OutboxEventMapper.toOutbox(event);
        await tx.outbox.create({
          data: outboxData,
        });
      }
    });

    DomainEvents.clearEventsForAggregate(order.id);

    if (hasEvents) {
      outboxRelay.notify();
    }
  }

  async save(order: Order): Promise<void> {
    const data = PrismaOrderMapper.toPrisma(order);
    const hasEvents = order.domainEvents.length > 0;

    await db.$transaction(async (tx) => {
      await tx.order.upsert({
        where: {
          id: order.id.toString(),
        },
        create: {
          ...data,
          items: {
            create: order.items.map((item) => ({
              id: item.id.toString(),
              clientId: item.clientId.toString(),
              productId: item.productId.toString(),
              productName: item.productName,
              quantity: item.quantity,
              price: item.price,
            })),
          },
        },
        update: {
          status: order.status,
        },
      });

      for (const event of order.domainEvents) {
        const outboxData = OutboxEventMapper.toOutbox(event);
        await tx.outbox.create({
          data: outboxData,
        });
      }
    });

    DomainEvents.clearEventsForAggregate(order.id);

    if (hasEvents) {
      outboxRelay.notify();
    }
  }

  async cancelIfPending(id: string): Promise<boolean> {
    const result = await db.order.updateMany({
      where: {
        id,
        status: "PENDING",
      },
      data: {
        status: "CANCELED",
      },
    });

    return result.count > 0;
  }

  async findById(id: string): Promise<Order | null> {
    const order = await db.order.findUnique({
      where: {
        id,
      },
      include: {
        items: true,
      },
    });

    if (!order) return null;

    return PrismaOrderMapper.toDomain(order);
  }

  async findManyOrdersByClientId(clientId: string): Promise<Order[] | null> {
    const orders = await db.order.findMany({
      where: {
        items: {
          some: {
            clientId,
          },
        },
      },
      include: {
        items: true,
      },
      orderBy: {
        createdAt: "desc",
      },
    });

    if (orders.length === 0) return null;

    return orders.map(PrismaOrderMapper.toDomain);
  }

  async findManyPendingOrdersByProductIds(productIds: string[]): Promise<Order[]> {
    const orders = await db.order.findMany({
      where: {
        status: "PENDING",
        items: {
          some: {
            productId: {
              in: productIds,
            },
          },
        },
      },
      include: {
        items: true,
      },
      orderBy: {
        createdAt: "desc",
      },
    });

    return orders.map(PrismaOrderMapper.toDomain);
  }

  async findManyConfirmedOrdersByProductIds(productIds: string[]): Promise<Order[]> {
    const orders = await db.order.findMany({
      where: {
        status: "CONFIRMED",
        items: {
          some: {
            productId: {
              in: productIds,
            },
          },
        },
      },
      include: {
        items: true,
      },
      orderBy: {
        createdAt: "desc",
      },
    });

    return orders.map(PrismaOrderMapper.toDomain);
  }

  async findManyConfirmedOrdersBySellerId(sellerId: string): Promise<Order[]> {
    const orders = await db.order.findMany({
      where: {
        status: "CONFIRMED",
        sellerId,
      },
      include: {
        items: true,
      },
      orderBy: {
        createdAt: "desc",
      },
    });

    return orders.map(PrismaOrderMapper.toDomain);
  }

  async findManyPendingOrdersBySellerId(sellerId: string): Promise<Order[]> {
    const orders = await db.order.findMany({
      where: {
        status: "PENDING",
        sellerId,
      },
      include: {
        items: true,
      },
      orderBy: {
        createdAt: "desc",
      },
    });

    return orders.map(PrismaOrderMapper.toDomain);
  }
}
