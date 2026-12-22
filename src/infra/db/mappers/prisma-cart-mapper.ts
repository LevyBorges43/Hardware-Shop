import { UniqueEntityId } from "#src/core/unique-entity-id.ts";
import { Cart } from "#src/domain/marketplace/enterprise/entities/cart.ts";
import { CartProduct } from "#src/domain/marketplace/enterprise/entities/cart-product.ts";
import { CartProductList } from "#src/domain/marketplace/enterprise/entities/cart-product-list.ts";
import type {
  Cart as PrismaCart,
  CartProduct as PrismaCartProduct,
} from "#generated/prisma";

type PrismaCartWithItems = PrismaCart & {
  items: PrismaCartProduct[];
};

export class PrismaCartMapper {
  static toDomain(raw: PrismaCartWithItems): Cart {
    const items = raw.items.map((item) =>
      CartProduct.create(
        {
          productId: new UniqueEntityId(item.productId),
          name: item.name,
          quantity: item.quantity,
          price: item.price,
        },
        new UniqueEntityId(item.id),
      ),
    );

    return Cart.create(
      {
        userId: new UniqueEntityId(raw.userId),
        items: new CartProductList(items),
      },
      new UniqueEntityId(raw.id),
    );
  }

  static toPrisma(cart: Cart) {
    return {
      id: cart.id.toString(),
      userId: cart.userId.toString(),
    };
  }
}
