import { ResourceNotFoundError } from "./resource-not-found-error.ts";
import { UserNotAllowedError } from "./user-not-allowed-error.ts";
import { UserNotFoundError } from "./user-not-found-error.ts";
import { ResourceDoesNotBelongError } from "./resource-does-not-belong-error.ts";
import { InvalidCredentialError } from "./invalid-credential-error.ts";
import { UserAlreadyExistsError } from "./user-already-exists-error.ts";
import { SameOldCredentialsError } from "./same-old-credentials-error.ts";
import { PaymentDeclinedError } from "./payment-declined-error.ts";
import { InsufficientStockError } from "./insufficient-stock-error.ts";
import { PriceMismatchError } from "./price-mismatch-error.ts";
import { OrderNotPendingError } from "./order-not-pending-error.ts";
import { PaymentConfigurationError } from "./payment-configuration-error.ts";
import { UserAlreadySellerError } from "./user-already-seller-error.ts";

export const errorStatusMap = new Map<Function, number>([
  [ResourceNotFoundError, 404],
  [UserNotFoundError, 404],
  [UserNotAllowedError, 403],
  [ResourceDoesNotBelongError, 403],
  [InvalidCredentialError, 401],
  [UserAlreadyExistsError, 409],
  [UserAlreadySellerError, 409],
  [OrderNotPendingError, 409],
  [SameOldCredentialsError, 400],
  [PaymentDeclinedError, 400],
  [InsufficientStockError, 400],
  [PriceMismatchError, 400],
  [PaymentConfigurationError, 503],
]);