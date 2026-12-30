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
import { RequiredUpdateFieldError } from "./required-update-field-error.ts";
import { AiNotConfiguredError } from "./ai-not-configured-error.ts";
import { AiProviderError } from "./ai-provider-error.ts";
import { PendingActionExpiredError } from "./pending-action-expired-error.ts";
import { PendingActionAlreadyResolvedError } from "./pending-action-already-resolved-error.ts";
import { ForbiddenError } from "./forbidden-error.ts";

export const errorStatusMap = new Map<Function, number>([
  [ResourceNotFoundError, 404],
  [UserNotFoundError, 404],
  [UserNotAllowedError, 403],
  [ResourceDoesNotBelongError, 403],
  [ForbiddenError, 403],
  [InvalidCredentialError, 401],
  [UserAlreadyExistsError, 409],
  [UserAlreadySellerError, 409],
  [OrderNotPendingError, 409],
  [PendingActionAlreadyResolvedError, 409],
  [PendingActionExpiredError, 410],
  [SameOldCredentialsError, 400],
  [PaymentDeclinedError, 400],
  [InsufficientStockError, 400],
  [PriceMismatchError, 400],
  [RequiredUpdateFieldError, 400],
  [PaymentConfigurationError, 503],
  [AiNotConfiguredError, 503],
  [AiProviderError, 502],
]);