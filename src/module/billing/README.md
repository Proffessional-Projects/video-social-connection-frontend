# Stripe Module - API Documentation

Complete API documentation for Stripe payment processing, including Card Management, Invoices, One-time Payments, and Subscriptions.

## Table of Contents

- [Module Overview](#module-overview)
- [Base Configuration](#base-configuration)
- [Authentication & Authorization](#authentication--authorization)
- [API Endpoints Overview](#api-endpoints-overview)
- [Card Management](#card-management)
- [Invoice Management](#invoice-management)
- [Payment Processing](#payment-processing)
- [Subscription Management](#subscription-management)
- [Data Models / DTOs](#data-models--dtos)
- [Validation Rules](#validation-rules)
- [Frontend Integration Notes](#frontend-integration-notes)
- [Error Handling Guide for FE](#error-handling-guide-for-fe)
- [Example FE Integration](#example-fe-integration)
- [Environment Variables & Config](#environment-variables--config)
- [Changelog / Versioning](#changelog--versioning)

---

## Module Overview

The **Stripe Module** provides comprehensive payment processing capabilities including card management, invoice creation and payment, one-time payments, and subscription management. The module integrates with Stripe's API to handle all payment operations securely.

### Business Purpose

- **Card Management**: Save, retrieve, and manage payment methods for users
- **Invoice Processing**: Create and manage invoices for billing
- **One-time Payments**: Process single payments via Payment Intents or Checkout Sessions
- **Subscription Management**: Handle recurring subscriptions with upgrade/downgrade capabilities
- **Feature Access Control**: Enforce subscription-based feature limits

### Real-World Use Cases

1. **E-commerce**: Process one-time product purchases
2. **SaaS Subscriptions**: Manage monthly/yearly subscription plans
3. **Billing**: Create and pay invoices for services
4. **Payment Methods**: Save cards for faster checkout
5. **Feature Gating**: Control access to premium features based on subscription tier

### Who Should Use This Module

- **Frontend Developers**: Building payment UIs, checkout flows, and subscription management
- **Mobile Developers**: Implementing in-app purchases and payment processing
- **Admin Panels**: Managing invoices, subscriptions, and payment methods

---

## Base Configuration

### Base API URL

```
Development: http://localhost:8080
Production: https://your-api-domain.com
```

All endpoints are prefixed with the base URL.

### API Versioning

Currently, the API does not use versioning. All endpoints are under `/stripe`.

### Required Headers

```http
Authorization: Bearer <JWT_TOKEN>
Content-Type: application/json
```

**Note**: Some payment endpoints support guest payments (no authentication required).

### Authentication Method

**JWT Bearer Token Authentication**

- Token must be included in the `Authorization` header as `Bearer <token>`
- Token is obtained from `/auth/login` or `/auth/signup` endpoints
- Token expiration: 7 days (604800 seconds)
- **Guest Payments**: Some payment endpoints support unauthenticated requests when `guestEmail` is provided

---

## Authentication & Authorization

### How Authentication Works

1. User authenticates via `/auth/login` or `/auth/signup`
2. Backend returns a JWT token
3. Frontend stores the token (localStorage, sessionStorage, or secure cookie)
4. Frontend includes token in `Authorization: Bearer <token>` header for all requests
5. Backend validates token and extracts user ID from `sub` claim

### Required Roles/Permissions

**Most endpoints require authentication** (JWT token). Exceptions:

- **Guest Payments**: Payment Intent and Checkout Session creation support guest payments when `guestEmail` is provided
- **Public Endpoints**: `/stripe/subscriptions/plans` is publicly accessible

**Admin-Only Endpoints:**

- `GET /stripe/cards/all` - Get all cards (admin only)

### Token Format and Expiration

```typescript
interface JwtPayload {
  sub: string // User ID (MongoDB ObjectId)
  email: string // User email
  exp: number // Expiration timestamp (Unix epoch)
  iat: number // Issued at timestamp
}
```

**Token Expiration Behavior:**

- Tokens expire after 7 days
- Expired tokens return `401 Unauthorized`
- Frontend should implement token refresh logic or redirect to login

---

## API Endpoints Overview

### Card Management

| Endpoint                    | HTTP Method | Description                   | Auth Required |
| --------------------------- | ----------- | ----------------------------- | ------------- |
| `/stripe/cards`             | `POST`      | Add a new payment method/card | Yes           |
| `/stripe/cards`             | `GET`       | Get user's saved cards        | Yes           |
| `/stripe/cards/all`         | `GET`       | Get all cards (admin only)    | Yes (Admin)   |
| `/stripe/cards/:id`         | `DELETE`    | Delete a card                 | Yes           |
| `/stripe/cards/:id/default` | `PATCH`     | Set a card as default         | Yes           |

### Invoice Management

| Endpoint                   | HTTP Method | Description          | Auth Required |
| -------------------------- | ----------- | -------------------- | ------------- |
| `/stripe/invoices`         | `POST`      | Create a new invoice | Yes           |
| `/stripe/invoices/:id`     | `GET`       | Get invoice by ID    | Yes           |
| `/stripe/invoices/pay/:id` | `POST`      | Pay an invoice       | Yes           |

### Payment Processing

| Endpoint                                     | HTTP Method | Description                        | Auth Required |
| -------------------------------------------- | ----------- | ---------------------------------- | ------------- |
| `/stripe/payments/intent`                    | `POST`      | Create Payment Intent (custom UI)  | Optional\*    |
| `/stripe/payments/intent/:id`                | `GET`       | Get Payment Intent status          | Optional\*    |
| `/stripe/payments/checkout`                  | `POST`      | Create Checkout Session (redirect) | Optional\*    |
| `/stripe/payments/verify-session/:sessionId` | `GET`       | Verify Checkout Session            | Optional\*    |

\*Optional: Supports guest payments when `guestEmail` is provided

### Subscription Management

| Endpoint                                  | HTTP Method | Description                     | Auth Required |
| ----------------------------------------- | ----------- | ------------------------------- | ------------- |
| `/stripe/subscriptions/checkout`          | `POST`      | Create subscription (hosted UI) | Yes           |
| `/stripe/subscriptions/intent`            | `POST`      | Create subscription (custom UI) | Yes           |
| `/stripe/subscriptions`                   | `GET`       | Get current subscription        | Yes           |
| `/stripe/subscriptions/history`           | `GET`       | Get subscription history        | Yes           |
| `/stripe/subscriptions/plans`             | `GET`       | Get available plans             | No            |
| `/stripe/subscriptions/usage`             | `GET`       | Get usage stats and limits      | Yes           |
| `/stripe/subscriptions/upgrade`           | `PATCH`     | Upgrade subscription            | Yes           |
| `/stripe/subscriptions/downgrade`         | `PATCH`     | Downgrade subscription          | Yes           |
| `/stripe/subscriptions/cancel`            | `POST`      | Cancel subscription             | Yes           |
| `/stripe/subscriptions/resume`            | `POST`      | Resume cancelled subscription   | Yes           |
| `/stripe/subscriptions/verify/:sessionId` | `GET`       | Verify checkout session         | Yes           |

---

## Card Management

### 1. Add Card

**URL:** `/stripe/cards`  
**Method:** `POST`  
**Description:** Adds a new payment method (card) to the user's account. The payment method must be created on the frontend using Stripe Elements and the payment method ID is sent to this endpoint.

**Authorization Required:** Yes

#### Request

**Headers:**

```http
Authorization: Bearer <JWT_TOKEN>
Content-Type: application/json
```

**Request Body Schema:**

```typescript
{
  paymentMethodId: string // Stripe payment method ID (e.g., "pm_1234567890abcdef")
}
```

**Field Descriptions:**

| Field             | Type     | Required | Description                                                 |
| ----------------- | -------- | -------- | ----------------------------------------------------------- |
| `paymentMethodId` | `string` | Yes      | Payment method ID created using Stripe Elements on frontend |

**Example Request:**

```json
{
  "paymentMethodId": "pm_1234567890abcdef"
}
```

#### Response

**Success Response Structure:**

```typescript
{
  data: CardDocument
  status: 200
  message: string
}
```

**HTTP Status Codes:**

- `200 OK`: Card added successfully
- `400 Bad Request`: Invalid payment method or duplicate card
- `401 Unauthorized`: Invalid or expired token
- `500 Internal Server Error`: Server error

**Response Body Schema:**

```typescript
interface CardDocument {
  _id: string // MongoDB ObjectId
  userId: string // User ID
  stripePaymentMethodId: string // Stripe payment method ID
  last4: string // Last 4 digits of card
  brand: string // Card brand (visa, mastercard, etc.)
  expiryMonth: number // Expiry month (1-12)
  expiryYear: number // Expiry year (YYYY)
  isDefault: boolean // Whether this is the default card
  createdAt: string // ISO 8601 timestamp
  updatedAt: string // ISO 8601 timestamp
}
```

**Example Success Response:**

```json
{
  "data": {
    "_id": "507f1f77bcf86cd799439011",
    "userId": "507f1f77bcf86cd799439012",
    "stripePaymentMethodId": "pm_1234567890abcdef",
    "last4": "4242",
    "brand": "visa",
    "expiryMonth": 12,
    "expiryYear": 2025,
    "isDefault": false,
    "createdAt": "2024-01-15T10:30:00.000Z",
    "updatedAt": "2024-01-15T10:30:00.000Z"
  },
  "status": 200,
  "message": "Card added successfully"
}
```

**Error Responses:**

| Status Code | Error Message                                     | Description                                   |
| ----------- | ------------------------------------------------- | --------------------------------------------- |
| `400`       | `Invalid payment method`                          | Payment method ID is invalid or doesn't exist |
| `400`       | `A card with the same fingerprint already exists` | Duplicate card detected                       |
| `401`       | `Unauthorized`                                    | Invalid or expired JWT token                  |
| `500`       | `Stripe API error occurred`                       | Stripe API error                              |

---

### 2. Get User Cards

**URL:** `/stripe/cards`  
**Method:** `GET`  
**Description:** Retrieves all saved payment methods (cards) for the authenticated user.

**Authorization Required:** Yes

#### Request

**Headers:**

```http
Authorization: Bearer <JWT_TOKEN>
```

**Query Parameters:** None

**Path Parameters:** None

**Request Body:** None

#### Response

**Success Response Structure:**

```typescript
{
  data: CardDocument[];
  status: 200;
  message: string;
}
```

**HTTP Status Codes:**

- `200 OK`: Cards retrieved successfully
- `401 Unauthorized`: Invalid or expired token
- `500 Internal Server Error`: Server error

**Example Success Response:**

```json
{
  "data": [
    {
      "_id": "507f1f77bcf86cd799439011",
      "userId": "507f1f77bcf86cd799439012",
      "stripePaymentMethodId": "pm_1234567890abcdef",
      "last4": "4242",
      "brand": "visa",
      "expiryMonth": 12,
      "expiryYear": 2025,
      "isDefault": true,
      "createdAt": "2024-01-15T10:30:00.000Z",
      "updatedAt": "2024-01-15T10:30:00.000Z"
    }
  ],
  "status": 200,
  "message": "Cards retrieved successfully"
}
```

---

### 3. Delete Card

**URL:** `/stripe/cards/:id`  
**Method:** `DELETE`  
**Description:** Deletes a saved payment method. Users can only delete their own cards.

**Authorization Required:** Yes

#### Request

**Headers:**

```http
Authorization: Bearer <JWT_TOKEN>
```

**Path Parameters:**

| Parameter | Type     | Required | Description                            |
| --------- | -------- | -------- | -------------------------------------- |
| `id`      | `string` | Yes      | MongoDB ObjectId of the card to delete |

#### Response

**Success Response Structure:**

```typescript
{
  data: null
  status: 200
  message: string
}
```

**HTTP Status Codes:**

- `200 OK`: Card deleted successfully
- `400 Bad Request`: Card not found or doesn't belong to user
- `401 Unauthorized`: Invalid or expired token
- `500 Internal Server Error`: Server error

**Example Success Response:**

```json
{
  "data": null,
  "status": 200,
  "message": "Card deleted successfully"
}
```

---

### 4. Set Default Card

**URL:** `/stripe/cards/:id/default`  
**Method:** `PATCH`  
**Description:** Sets a card as the default payment method. Only one card can be default at a time.

**Authorization Required:** Yes

#### Request

**Headers:**

```http
Authorization: Bearer <JWT_TOKEN>
Content-Type: application/json
```

**Path Parameters:**

| Parameter | Type     | Required | Description                                    |
| --------- | -------- | -------- | ---------------------------------------------- |
| `id`      | `string` | Yes      | MongoDB ObjectId of the card to set as default |

**Request Body:** Empty object `{}` or no body required

#### Response

**Success Response Structure:**

```typescript
{
  data: CardDocument
  status: 200
  message: string
}
```

**HTTP Status Codes:**

- `200 OK`: Card set as default successfully
- `400 Bad Request`: Card not found
- `401 Unauthorized`: Invalid or expired token
- `500 Internal Server Error`: Server error

**Example Success Response:**

```json
{
  "data": {
    "_id": "507f1f77bcf86cd799439011",
    "last4": "4242",
    "brand": "visa",
    "isDefault": true
  },
  "status": 200,
  "message": "Card set as default successfully"
}
```

---

## Invoice Management

### 1. Create Invoice

**URL:** `/stripe/invoices`  
**Method:** `POST`  
**Description:** Creates a new invoice for a customer. The invoice is created in draft status and must be finalized before payment.

**Authorization Required:** Yes

#### Request

**Headers:**

```http
Authorization: Bearer <JWT_TOKEN>
Content-Type: application/json
```

**Request Body Schema:**

```typescript
{
  customerId: string;      // User ID (MongoDB ObjectId)
  amount: number;          // Amount in cents (e.g., 2000 = $20.00)
  currency: string;        // Currency code (ISO 4217, e.g., "usd")
  description: string;      // Invoice description
  metadata?: Record<string, string>;  // Optional metadata
}
```

**Field Descriptions:**

| Field         | Type     | Required | Description                     |
| ------------- | -------- | -------- | ------------------------------- |
| `customerId`  | `string` | Yes      | User ID to create invoice for   |
| `amount`      | `number` | Yes      | Amount in cents (minimum: 1)    |
| `currency`    | `string` | Yes      | Currency code (ISO 4217 format) |
| `description` | `string` | Yes      | Description of the invoice item |
| `metadata`    | `object` | No       | Key-value pairs for custom data |

**Example Request:**

```json
{
  "customerId": "507f1f77bcf86cd799439011",
  "amount": 2000,
  "currency": "usd",
  "description": "Service fee",
  "metadata": {
    "orderId": "12345",
    "source": "website"
  }
}
```

#### Response

**Success Response Structure:**

```typescript
{
  data: Stripe.Invoice
  status: 200
  message: string
}
```

**HTTP Status Codes:**

- `200 OK`: Invoice created successfully
- `400 Bad Request`: Validation error or customer not found
- `401 Unauthorized`: Invalid or expired token
- `500 Internal Server Error`: Server error

**Example Success Response:**

```json
{
  "data": {
    "id": "in_1234567890abcdef",
    "object": "invoice",
    "amount_due": 2000,
    "amount_paid": 0,
    "currency": "usd",
    "status": "draft",
    "customer": "cus_1234567890",
    "created": 1733011200
  },
  "status": 200,
  "message": "Invoice created successfully"
}
```

---

### 2. Get Invoice By ID

**URL:** `/stripe/invoices/:id`  
**Method:** `GET`  
**Description:** Retrieves an invoice by its Stripe invoice ID.

**Authorization Required:** Yes

#### Request

**Headers:**

```http
Authorization: Bearer <JWT_TOKEN>
```

**Path Parameters:**

| Parameter | Type     | Required | Description                                     |
| --------- | -------- | -------- | ----------------------------------------------- |
| `id`      | `string` | Yes      | Stripe invoice ID (e.g., "in_1234567890abcdef") |

#### Response

**Success Response Structure:**

```typescript
{
  data: Stripe.Invoice
  status: 200
  message: string
}
```

**HTTP Status Codes:**

- `200 OK`: Invoice retrieved successfully
- `400 Bad Request`: Invoice not found
- `401 Unauthorized`: Invalid or expired token
- `500 Internal Server Error`: Server error

**Example Success Response:**

```json
{
  "data": {
    "id": "in_1234567890abcdef",
    "object": "invoice",
    "amount_due": 2000,
    "amount_paid": 0,
    "currency": "usd",
    "status": "open",
    "customer": "cus_1234567890",
    "created": 1733011200,
    "hosted_invoice_url": "https://invoice.stripe.com/i/acct_..."
  },
  "status": 200,
  "message": "Invoice retrieved successfully"
}
```

---

### 3. Pay Invoice

**URL:** `/stripe/invoices/pay/:id`  
**Method:** `POST`  
**Description:** Pays a finalized invoice. Can charge the customer's saved card or mark as paid manually.

**Authorization Required:** Yes

#### Request

**Headers:**

```http
Authorization: Bearer <JWT_TOKEN>
Content-Type: application/json
```

**Path Parameters:**

| Parameter | Type     | Required | Description              |
| --------- | -------- | -------- | ------------------------ |
| `id`      | `string` | Yes      | Stripe invoice ID to pay |

**Request Body Schema:**

```typescript
{
  payWithCard: boolean // true = charge saved card, false = mark as paid manually
}
```

**Example Request:**

```json
{
  "payWithCard": true
}
```

#### Response

**Success Response Structure:**

```typescript
{
  data: Stripe.Invoice
  status: 200
  message: string
}
```

**HTTP Status Codes:**

- `200 OK`: Invoice paid successfully
- `400 Bad Request`: Invoice not found, already paid, or not in open status
- `401 Unauthorized`: Invalid or expired token
- `500 Internal Server Error`: Server error

**Example Success Response:**

```json
{
  "data": {
    "id": "in_1234567890abcdef",
    "status": "paid",
    "amount_paid": 2000,
    "paid": true
  },
  "status": 200,
  "message": "Invoice paid successfully"
}
```

**Error Responses:**

| Status Code | Error Message                   | Description                                   |
| ----------- | ------------------------------- | --------------------------------------------- |
| `400`       | `Invoice not found`             | Invoice doesn't exist                         |
| `400`       | `Invoice is already paid`       | Invoice has already been paid                 |
| `400`       | `Invoice is not in open status` | Invoice must be finalized/open before payment |

---

## Payment Processing

### 1. Create Payment Intent

**URL:** `/stripe/payments/intent`  
**Method:** `POST`  
**Description:** Creates a Payment Intent for custom UI flow using Stripe Elements. Supports both authenticated and guest payments.

**Authorization Required:** Optional (required for authenticated payments, `guestEmail` required for guest payments)

#### Request

**Headers:**

```http
Authorization: Bearer <JWT_TOKEN>  // Optional for guest payments
Content-Type: application/json
```

**Request Body Schema:**

```typescript
{
  amount: number;                    // Amount in cents (minimum: 50)
  currency: string;                   // Currency code (default: "usd")
  description: string;                // Payment description
  metadata?: Record<string, string>;  // Optional metadata
  guestEmail?: string;                // Required for guest payments
}
```

**Field Descriptions:**

| Field         | Type     | Required    | Description                                           |
| ------------- | -------- | ----------- | ----------------------------------------------------- |
| `amount`      | `number` | Yes         | Amount in cents (minimum: 50)                         |
| `currency`    | `string` | Yes         | Currency code (ISO 4217 format)                       |
| `description` | `string` | Yes         | Description of the payment                            |
| `metadata`    | `object` | No          | Key-value pairs for custom data                       |
| `guestEmail`  | `string` | Conditional | Required when not authenticated (must be valid email) |

**Example Request (Authenticated):**

```json
{
  "amount": 2000,
  "currency": "usd",
  "description": "Product purchase",
  "metadata": {
    "orderId": "ORD-123",
    "productId": "PROD-456"
  }
}
```

**Example Request (Guest):**

```json
{
  "amount": 2000,
  "currency": "usd",
  "description": "Product purchase",
  "guestEmail": "customer@example.com",
  "metadata": {
    "orderId": "ORD-123"
  }
}
```

#### Response

**Success Response Structure:**

```typescript
{
  data: Stripe.PaymentIntent
  status: 200
  message: string
}
```

**HTTP Status Codes:**

- `200 OK`: Payment Intent created successfully
- `400 Bad Request`: Validation error or guest email required
- `401 Unauthorized`: Invalid token (if authenticated)
- `500 Internal Server Error`: Server error

**Example Success Response:**

```json
{
  "data": {
    "id": "pi_1234567890abcdef",
    "object": "payment_intent",
    "client_secret": "pi_1234567890abcdef_secret_...",
    "amount": 2000,
    "currency": "usd",
    "status": "requires_payment_method",
    "description": "Product purchase"
  },
  "status": 200,
  "message": "Payment intent created successfully"
}
```

**Important Notes:**

- Use `client_secret` with Stripe Elements on frontend to collect payment
- Payment Intent status will be `requires_payment_method` initially
- After payment confirmation, status changes to `succeeded` or `requires_action`

---

### 2. Get Payment Intent

**URL:** `/stripe/payments/intent/:id`  
**Method:** `GET`  
**Description:** Retrieves a Payment Intent by ID to check payment status.

**Authorization Required:** Optional

#### Request

**Headers:**

```http
Authorization: Bearer <JWT_TOKEN>  // Optional
```

**Path Parameters:**

| Parameter | Type     | Required | Description                                            |
| --------- | -------- | -------- | ------------------------------------------------------ |
| `id`      | `string` | Yes      | Stripe Payment Intent ID (e.g., "pi_1234567890abcdef") |

#### Response

**Success Response Structure:**

```typescript
{
  data: Stripe.PaymentIntent
  status: 200
  message: string
}
```

**Example Success Response:**

```json
{
  "data": {
    "id": "pi_1234567890abcdef",
    "amount": 2000,
    "currency": "usd",
    "status": "succeeded",
    "payment_method": "pm_1234567890",
    "charges": {
      "data": [
        {
          "id": "ch_1234567890",
          "paid": true,
          "amount": 2000
        }
      ]
    }
  },
  "status": 200,
  "message": "Payment intent retrieved successfully"
}
```

**Payment Intent Statuses:**

- `requires_payment_method`: Needs payment method
- `requires_confirmation`: Needs confirmation
- `requires_action`: Needs 3D Secure or other action
- `processing`: Payment is processing
- `succeeded`: Payment succeeded
- `canceled`: Payment canceled

---

### 3. Create Checkout Session

**URL:** `/stripe/payments/checkout`  
**Method:** `POST`  
**Description:** Creates a Checkout Session for redirect flow. User is redirected to Stripe's hosted payment page.

**Authorization Required:** Optional (required for authenticated payments, `guestEmail` required for guest payments)

#### Request

**Headers:**

```http
Authorization: Bearer <JWT_TOKEN>  // Optional for guest payments
Content-Type: application/json
```

**Request Body Schema:**

```typescript
{
  amount: number;                    // Amount in cents (minimum: 50)
  currency: string;                   // Currency code (default: "usd")
  description: string;                // Payment description
  successUrl: string;                 // URL to redirect after successful payment
  cancelUrl: string;                  // URL to redirect if payment cancelled
  metadata?: Record<string, string>;  // Optional metadata
  guestEmail?: string;                // Required for guest payments
}
```

**Field Descriptions:**

| Field         | Type     | Required    | Description                                           |
| ------------- | -------- | ----------- | ----------------------------------------------------- |
| `amount`      | `number` | Yes         | Amount in cents (minimum: 50)                         |
| `currency`    | `string` | Yes         | Currency code (ISO 4217 format)                       |
| `description` | `string` | Yes         | Description of the payment                            |
| `successUrl`  | `string` | Yes         | Valid URL to redirect after success                   |
| `cancelUrl`   | `string` | Yes         | Valid URL to redirect if cancelled                    |
| `metadata`    | `object` | No          | Key-value pairs for custom data                       |
| `guestEmail`  | `string` | Conditional | Required when not authenticated (must be valid email) |

**Example Request:**

```json
{
  "amount": 2000,
  "currency": "usd",
  "description": "Product purchase",
  "successUrl": "https://yoursite.com/payment/success",
  "cancelUrl": "https://yoursite.com/payment/cancel",
  "metadata": {
    "orderId": "ORD-123"
  },
  "guestEmail": "customer@example.com"
}
```

#### Response

**Success Response Structure:**

```typescript
{
  data: Stripe.Checkout.Session
  status: 200
  message: string
}
```

**HTTP Status Codes:**

- `200 OK`: Checkout Session created successfully
- `400 Bad Request`: Validation error or guest email required
- `401 Unauthorized`: Invalid token (if authenticated)
- `500 Internal Server Error`: Server error

**Example Success Response:**

```json
{
  "data": {
    "id": "cs_test_1234567890abcdef",
    "object": "checkout.session",
    "url": "https://checkout.stripe.com/pay/cs_test_...",
    "status": "open",
    "amount_total": 2000,
    "currency": "usd"
  },
  "status": 200,
  "message": "Checkout session created successfully"
}
```

**Important Notes:**

- Redirect user to `url` to complete payment
- After payment, user is redirected to `successUrl` or `cancelUrl`
- Use webhook handler for reliable payment processing (webhook is source of truth)
- Verify session after redirect for immediate UX feedback

---

### 4. Verify Checkout Session

**URL:** `/stripe/payments/verify-session/:sessionId`  
**Method:** `GET`  
**Description:** Verifies a Checkout Session after user returns from Stripe. Provides immediate UX feedback (webhook handles reliable processing in background).

**Authorization Required:** Optional

#### Request

**Headers:**

```http
Authorization: Bearer <JWT_TOKEN>  // Optional
```

**Path Parameters:**

| Parameter   | Type     | Required | Description                                                   |
| ----------- | -------- | -------- | ------------------------------------------------------------- |
| `sessionId` | `string` | Yes      | Stripe Checkout Session ID (e.g., "cs_test_1234567890abcdef") |

#### Response

**Success Response Structure:**

```typescript
{
  data: Stripe.Checkout.Session
  status: 200
  message: string
}
```

**Example Success Response:**

```json
{
  "data": {
    "id": "cs_test_1234567890abcdef",
    "payment_status": "paid",
    "status": "complete",
    "amount_total": 2000,
    "currency": "usd",
    "customer": "cus_1234567890"
  },
  "status": 200,
  "message": "Session verified successfully"
}
```

**Checkout Session Statuses:**

- `open`: Session is open
- `complete`: Payment completed successfully
- `expired`: Session expired

**Payment Statuses:**

- `paid`: Payment succeeded
- `unpaid`: Payment not completed
- `no_payment_required`: No payment needed

---

## Subscription Management

### 1. Create Subscription Checkout

**URL:** `/stripe/subscriptions/checkout`  
**Method:** `POST`  
**Description:** Creates a subscription using Stripe's hosted Checkout UI. Stripe handles card collection and payment method setup.

**Authorization Required:** Yes

#### Request

**Headers:**

```http
Authorization: Bearer <JWT_TOKEN>
Content-Type: application/json
```

**Request Body Schema:**

```typescript
{
  priceId: string;                    // Stripe Price ID for the subscription plan
  successUrl: string;                 // URL to redirect after successful subscription
  cancelUrl: string;                  // URL to redirect if subscription cancelled
  metadata?: Record<string, string>;  // Optional metadata
}
```

**Field Descriptions:**

| Field        | Type     | Required | Description                                      |
| ------------ | -------- | -------- | ------------------------------------------------ |
| `priceId`    | `string` | Yes      | Stripe Price ID (e.g., "price_1234567890abcdef") |
| `successUrl` | `string` | Yes      | Valid URL to redirect after success              |
| `cancelUrl`  | `string` | Yes      | Valid URL to redirect if cancelled               |
| `metadata`   | `object` | No       | Key-value pairs for custom data                  |

**Example Request:**

```json
{
  "priceId": "price_1234567890abcdef",
  "successUrl": "https://yoursite.com/subscription/success",
  "cancelUrl": "https://yoursite.com/subscription/cancel",
  "metadata": {
    "source": "website",
    "campaign": "spring-sale"
  }
}
```

#### Response

**Success Response Structure:**

```typescript
{
  data: Stripe.Checkout.Session
  status: 200
  message: string
}
```

**HTTP Status Codes:**

- `200 OK`: Checkout Session created successfully
- `400 Bad Request`: Validation error or invalid plan
- `401 Unauthorized`: Invalid or expired token
- `500 Internal Server Error`: Server error

**Example Success Response:**

```json
{
  "data": {
    "id": "cs_test_1234567890abcdef",
    "object": "checkout.session",
    "url": "https://checkout.stripe.com/subscription/cs_test_...",
    "status": "open",
    "mode": "subscription"
  },
  "status": 200,
  "message": "Subscription created successfully"
}
```

**Important Notes:**

- Redirect user to `url` to complete subscription setup
- After completion, user is redirected to `successUrl` or `cancelUrl`
- Use webhook handler for reliable subscription processing
- Verify session after redirect for immediate UX feedback

---

### 2. Create Subscription Intent

**URL:** `/stripe/subscriptions/intent`  
**Method:** `POST`  
**Description:** Creates a subscription using custom UI. Requires user to have a payment method already saved.

**Authorization Required:** Yes

#### Request

**Headers:**

```http
Authorization: Bearer <JWT_TOKEN>
Content-Type: application/json
```

**Request Body Schema:**

```typescript
{
  priceId: string;                    // Stripe Price ID for the subscription plan
  metadata?: Record<string, string>;  // Optional metadata
}
```

**Field Descriptions:**

| Field      | Type     | Required | Description                                      |
| ---------- | -------- | -------- | ------------------------------------------------ |
| `priceId`  | `string` | Yes      | Stripe Price ID (e.g., "price_1234567890abcdef") |
| `metadata` | `object` | No       | Key-value pairs for custom data                  |

**Example Request:**

```json
{
  "priceId": "price_1234567890abcdef",
  "metadata": {
    "source": "website"
  }
}
```

#### Response

**Success Response Structure:**

```typescript
{
  data: Stripe.Subscription
  status: 200
  message: string
}
```

**HTTP Status Codes:**

- `200 OK`: Subscription created successfully
- `400 Bad Request`: Validation error, no payment method, or user already has subscription
- `401 Unauthorized`: Invalid or expired token
- `500 Internal Server Error`: Server error

**Example Success Response:**

```json
{
  "data": {
    "id": "sub_1234567890abcdef",
    "object": "subscription",
    "status": "active",
    "current_period_start": 1733011200,
    "current_period_end": 1735689600,
    "cancel_at_period_end": false,
    "items": {
      "data": [
        {
          "price": {
            "id": "price_1234567890abcdef",
            "amount": 2900,
            "currency": "usd",
            "recurring": {
              "interval": "month"
            }
          }
        }
      ]
    }
  },
  "status": 200,
  "message": "Subscription created successfully"
}
```

**Error Responses:**

| Status Code | Error Message                                 | Description                                    |
| ----------- | --------------------------------------------- | ---------------------------------------------- |
| `400`       | `User already has an active subscription`     | User cannot have multiple active subscriptions |
| `400`       | `Payment method is required for subscription` | User must have a saved card                    |
| `400`       | `Invalid subscription plan`                   | Price ID is invalid                            |

---

### 3. Get Current Subscription

**URL:** `/stripe/subscriptions`  
**Method:** `GET`  
**Description:** Retrieves the user's current active subscription.

**Authorization Required:** Yes

#### Request

**Headers:**

```http
Authorization: Bearer <JWT_TOKEN>
```

#### Response

**Success Response Structure:**

```typescript
{
  data: Stripe.Subscription | null
  status: 200
  message: string
}
```

**HTTP Status Codes:**

- `200 OK`: Subscription retrieved successfully (or no subscription)
- `401 Unauthorized`: Invalid or expired token
- `500 Internal Server Error`: Server error

**Example Success Response:**

```json
{
  "data": {
    "id": "sub_1234567890abcdef",
    "status": "active",
    "current_period_start": 1733011200,
    "current_period_end": 1735689600,
    "cancel_at_period_end": false,
    "items": {
      "data": [
        {
          "price": {
            "id": "price_1234567890abcdef",
            "amount": 2900,
            "currency": "usd"
          }
        }
      ]
    }
  },
  "status": 200,
  "message": "Subscription retrieved successfully"
}
```

**Subscription Statuses:**

- `active`: Subscription is active
- `canceled`: Subscription is canceled
- `past_due`: Payment failed, retrying
- `unpaid`: Payment failed, subscription suspended
- `incomplete`: Initial payment failed
- `trialing`: In trial period

---

### 4. Get Subscription History

**URL:** `/stripe/subscriptions/history`  
**Method:** `GET`  
**Description:** Retrieves all subscription history for the user (active and past subscriptions).

**Authorization Required:** Yes

#### Request

**Headers:**

```http
Authorization: Bearer <JWT_TOKEN>
```

#### Response

**Success Response Structure:**

```typescript
{
  data: Stripe.Subscription[];
  status: 200;
  message: string;
}
```

**Example Success Response:**

```json
{
  "data": [
    {
      "id": "sub_1234567890abcdef",
      "status": "active",
      "created": 1733011200,
      "current_period_end": 1735689600
    },
    {
      "id": "sub_0987654321fedcba",
      "status": "canceled",
      "created": 1727913600,
      "canceled_at": 1733011200
    }
  ],
  "status": 200,
  "message": "Subscriptions retrieved successfully"
}
```

---

### 5. Get Available Plans

**URL:** `/stripe/subscriptions/plans`  
**Method:** `GET`  
**Description:** Retrieves all available subscription plans. This is a public endpoint (no authentication required).

**Authorization Required:** No

#### Request

**Headers:** None required

#### Response

**Success Response Structure:**

```typescript
{
  data: PlanDefinition[];
  status: 200;
  message: string;
}
```

**Example Success Response:**

```json
{
  "data": [
    {
      "name": "Free",
      "tier": "free",
      "description": "Perfect for getting started",
      "monthlyPrice": 0,
      "yearlyPrice": 0,
      "currency": "usd",
      "featureLimits": {
        "viralContentDiscovery": "basic",
        "analyticsChannelsPerMonth": 5,
        "scriptAnalyzerPerMonth": 3,
        "scriptRewriter": false,
        "manualPosting": false
      },
      "features": [
        "Basic viral content discovery",
        "Limited analytics (5 channels/month)",
        "Script analyzer (3 scripts/month)"
      ],
      "isMostPopular": false
    },
    {
      "name": "Pro",
      "tier": "pro",
      "description": "For content creators who want to scale",
      "monthlyPrice": 2900,
      "yearlyPrice": 27840,
      "currency": "usd",
      "featureLimits": {
        "viralContentDiscovery": "unlimited",
        "analyticsChannelsPerMonth": -1,
        "scriptAnalyzerPerMonth": -1,
        "scriptRewriter": true,
        "manualPosting": true
      },
      "features": [
        "Unlimited viral content discovery",
        "Unlimited analytics",
        "Manual posting to all platforms"
      ],
      "isMostPopular": true
    }
  ],
  "status": 200,
  "message": "Subscription plans retrieved successfully"
}
```

---

### 6. Get Usage Stats

**URL:** `/stripe/subscriptions/usage`  
**Method:** `GET`  
**Description:** Retrieves current usage statistics and feature limits for the user based on their subscription plan.

**Authorization Required:** Yes

#### Request

**Headers:**

```http
Authorization: Bearer <JWT_TOKEN>
```

#### Response

**Success Response Structure:**

```typescript
{
  data: UsageStats
  status: 200
  message: string
}
```

**Example Success Response:**

```json
{
  "data": {
    "subscription": {
      "tier": "pro",
      "status": "active"
    },
    "usage": {
      "analyticsChannelsUsed": 3,
      "analyticsChannelsLimit": -1,
      "scriptAnalyzerUsed": 5,
      "scriptAnalyzerLimit": -1
    },
    "limits": {
      "viralContentDiscovery": "unlimited",
      "analyticsChannelsPerMonth": -1,
      "scriptAnalyzerPerMonth": -1,
      "scriptRewriter": true,
      "manualPosting": true
    }
  },
  "status": 200,
  "message": "Subscription plans retrieved successfully"
}
```

---

### 7. Upgrade Subscription

**URL:** `/stripe/subscriptions/upgrade`  
**Method:** `PATCH`  
**Description:** Upgrades subscription to a higher tier. Changes take effect immediately with prorated charges/credits.

**Authorization Required:** Yes

#### Request

**Headers:**

```http
Authorization: Bearer <JWT_TOKEN>
Content-Type: application/json
```

**Request Body Schema:**

```typescript
{
  newPriceId: string // Stripe Price ID for the new plan
}
```

**Example Request:**

```json
{
  "newPriceId": "price_1234567890abcdef"
}
```

#### Response

**Success Response Structure:**

```typescript
{
  data: Stripe.Subscription
  status: 200
  message: string
}
```

**HTTP Status Codes:**

- `200 OK`: Subscription upgraded successfully
- `400 Bad Request`: Invalid plan or cannot upgrade to same plan
- `401 Unauthorized`: Invalid or expired token
- `404 Not Found`: No active subscription found
- `500 Internal Server Error`: Server error

**Important Notes:**

- Upgrade takes effect immediately
- User is charged/credited prorated amount
- Higher tier features are immediately available

---

### 8. Downgrade Subscription

**URL:** `/stripe/subscriptions/downgrade`  
**Method:** `PATCH`  
**Description:** Downgrades subscription to a lower tier. Changes take effect from the next billing cycle (no immediate charge).

**Authorization Required:** Yes

#### Request

**Headers:**

```http
Authorization: Bearer <JWT_TOKEN>
Content-Type: application/json
```

**Request Body Schema:**

```typescript
{
  newPriceId: string // Stripe Price ID for the new plan
}
```

**Example Request:**

```json
{
  "newPriceId": "price_0987654321fedcba"
}
```

#### Response

**Success Response Structure:**

```typescript
{
  data: Stripe.Subscription
  status: 200
  message: string
}
```

**Important Notes:**

- Downgrade takes effect at next billing cycle
- No immediate charge or refund
- User keeps current tier features until period ends

---

### 9. Cancel Subscription

**URL:** `/stripe/subscriptions/cancel`  
**Method:** `POST`  
**Description:** Cancels the subscription. By default, cancels at period end. Set `cancelAtPeriodEnd=false` for immediate cancellation.

**Authorization Required:** Yes

#### Request

**Headers:**

```http
Authorization: Bearer <JWT_TOKEN>
Content-Type: application/json
```

**Request Body Schema:**

```typescript
{
  cancelAtPeriodEnd?: boolean;  // true = cancel at period end (default), false = immediate
}
```

**Example Request:**

```json
{
  "cancelAtPeriodEnd": true
}
```

#### Response

**Success Response Structure:**

```typescript
{
  data: Stripe.Subscription
  status: 200
  message: string
}
```

**HTTP Status Codes:**

- `200 OK`: Subscription canceled successfully
- `400 Bad Request`: No active subscription found
- `401 Unauthorized`: Invalid or expired token
- `500 Internal Server Error`: Server error

**Important Notes:**

- `cancelAtPeriodEnd: true` (default): User keeps access until period ends
- `cancelAtPeriodEnd: false`: Immediate cancellation, access revoked immediately

---

### 10. Resume Subscription

**URL:** `/stripe/subscriptions/resume`  
**Method:** `POST`  
**Description:** Resumes a cancelled subscription before the period ends. Subscription continues normally.

**Authorization Required:** Yes

#### Request

**Headers:**

```http
Authorization: Bearer <JWT_TOKEN>
```

**Request Body:** None

#### Response

**Success Response Structure:**

```typescript
{
  data: Stripe.Subscription
  status: 200
  message: string
}
```

**HTTP Status Codes:**

- `200 OK`: Subscription resumed successfully
- `400 Bad Request`: No cancelled subscription found or period already ended
- `401 Unauthorized`: Invalid or expired token
- `500 Internal Server Error`: Server error

---

## Data Models / DTOs

### Card DTOs

#### AddCardDto

```typescript
interface AddCardDto {
  paymentMethodId: string // Stripe payment method ID
}
```

#### SetDefaultCardDto

```typescript
interface SetDefaultCardDto {
  // Empty object or no body required
}
```

### Invoice DTOs

#### CreateInvoiceDto

```typescript
interface CreateInvoiceDto {
  customerId: string // User ID
  amount: number // Amount in cents (min: 1)
  currency: string // Currency code (ISO 4217)
  description: string // Invoice description
  metadata?: Record<string, string> // Optional metadata
}
```

#### PayInvoiceDto

```typescript
interface PayInvoiceDto {
  payWithCard: boolean // true = charge saved card, false = mark as paid
}
```

### Payment DTOs

#### CreatePaymentIntentDto

```typescript
interface CreatePaymentIntentDto {
  amount: number // Amount in cents (min: 50)
  currency: string // Currency code (default: "usd")
  description: string // Payment description
  metadata?: Record<string, string> // Optional metadata
  guestEmail?: string // Required for guest payments
}
```

#### CreateCheckoutSessionDto

```typescript
interface CreateCheckoutSessionDto {
  amount: number // Amount in cents (min: 50)
  currency: string // Currency code (default: "usd")
  description: string // Payment description
  successUrl: string // Success redirect URL
  cancelUrl: string // Cancel redirect URL
  metadata?: Record<string, string> // Optional metadata
  guestEmail?: string // Required for guest payments
}
```

### Subscription DTOs

#### CreateSubscriptionCheckoutDto

```typescript
interface CreateSubscriptionCheckoutDto {
  priceId: string // Stripe Price ID
  successUrl: string // Success redirect URL
  cancelUrl: string // Cancel redirect URL
  metadata?: Record<string, string> // Optional metadata
}
```

#### CreateSubscriptionIntentDto

```typescript
interface CreateSubscriptionIntentDto {
  priceId: string // Stripe Price ID
  metadata?: Record<string, string> // Optional metadata
}
```

#### UpdateSubscriptionDto

```typescript
interface UpdateSubscriptionDto {
  newPriceId: string // New Stripe Price ID
}
```

#### CancelSubscriptionDto

```typescript
interface CancelSubscriptionDto {
  cancelAtPeriodEnd?: boolean // Default: true
}
```

### Response Models

#### CardDocument

```typescript
interface CardDocument {
  _id: string // MongoDB ObjectId
  userId: string // User ID
  stripePaymentMethodId: string // Stripe payment method ID
  last4: string // Last 4 digits
  brand: string // Card brand (visa, mastercard, etc.)
  expiryMonth: number // Expiry month (1-12)
  expiryYear: number // Expiry year (YYYY)
  isDefault: boolean // Is default card
  createdAt: string // ISO 8601 timestamp
  updatedAt: string // ISO 8601 timestamp
}
```

#### PlanDefinition

```typescript
interface PlanDefinition {
  name: string // Plan name
  tier: 'free' | 'pro' | 'agency' // Plan tier
  description: string // Plan description
  monthlyPrice: number // Monthly price in cents
  yearlyPrice: number // Yearly price in cents
  currency: string // Currency code
  featureLimits: FeatureLimits // Feature restrictions
  features: string[] // Included features
  disabledFeatures: string[] // Disabled features
  isMostPopular: boolean // Is most popular plan
  sortOrder: number // Display order
}
```

#### FeatureLimits

```typescript
interface FeatureLimits {
  viralContentDiscovery: 'basic' | 'unlimited'
  analyticsChannelsPerMonth: number // -1 for unlimited
  scriptAnalyzerPerMonth: number // -1 for unlimited
  scriptRewriter: boolean
  competitorFinder: boolean
  manualPosting: boolean
  advancedSearchFilters: boolean
  exportDataReports: boolean
  teamMembers: number
  whiteLabelReports: boolean
  apiAccess: boolean
  customIntegrations: boolean
  dedicatedAccountManager: boolean
  customTrainingSessions: boolean
}
```

### Enums

**PlanTier:**

```typescript
enum PlanTier {
  FREE = 'free',
  PRO = 'pro',
  AGENCY = 'agency'
}
```

**BillingInterval:**

```typescript
enum BillingInterval {
  MONTHLY = 'month',
  YEARLY = 'year'
}
```

**Subscription Status:**

```typescript
type SubscriptionStatus =
  | 'active'
  | 'canceled'
  | 'past_due'
  | 'unpaid'
  | 'incomplete'
  | 'trialing'
```

**Payment Intent Status:**

```typescript
type PaymentIntentStatus =
  | 'requires_payment_method'
  | 'requires_confirmation'
  | 'requires_action'
  | 'processing'
  | 'succeeded'
  | 'canceled'
```

---

## Validation Rules

### Card Management

| Field             | Required | Type   | Constraints                            | Notes                         |
| ----------------- | -------- | ------ | -------------------------------------- | ----------------------------- |
| `paymentMethodId` | Yes      | String | Must be valid Stripe payment method ID | Created using Stripe Elements |

### Invoice Management

| Field         | Required | Type    | Constraints            | Notes                    |
| ------------- | -------- | ------- | ---------------------- | ------------------------ |
| `customerId`  | Yes      | String  | Valid MongoDB ObjectId | User ID                  |
| `amount`      | Yes      | Number  | Minimum: 1             | Amount in cents          |
| `currency`    | String   | Yes     | ISO 4217 format        | e.g., "usd", "eur"       |
| `description` | Yes      | String  | -                      | Invoice description      |
| `metadata`    | No       | Object  | Key-value pairs        | Optional custom data     |
| `payWithCard` | Yes      | Boolean | -                      | For pay invoice endpoint |

### Payment Processing

| Field         | Required    | Type   | Constraints        | Notes                          |
| ------------- | ----------- | ------ | ------------------ | ------------------------------ |
| `amount`      | Yes         | Number | Minimum: 50        | Amount in cents                |
| `currency`    | Yes         | String | ISO 4217 format    | Default: "usd"                 |
| `description` | Yes         | String | -                  | Payment description            |
| `successUrl`  | Yes\*       | String | Valid URL          | Required for checkout sessions |
| `cancelUrl`   | Yes\*       | String | Valid URL          | Required for checkout sessions |
| `metadata`    | No          | Object | Key-value pairs    | Optional custom data           |
| `guestEmail`  | Conditional | String | Valid email format | Required for guest payments    |

### Subscription Management

| Field               | Required | Type    | Constraints           | Notes                 |
| ------------------- | -------- | ------- | --------------------- | --------------------- |
| `priceId`           | Yes      | String  | Valid Stripe Price ID | Must exist in Stripe  |
| `successUrl`        | Yes\*    | String  | Valid URL             | Required for checkout |
| `cancelUrl`         | Yes\*    | String  | Valid URL             | Required for checkout |
| `newPriceId`        | Yes      | String  | Valid Stripe Price ID | For upgrade/downgrade |
| `cancelAtPeriodEnd` | No       | Boolean | -                     | Default: true         |
| `metadata`          | No       | Object  | Key-value pairs       | Optional custom data  |

### Backend-Side Validations

**Frontend should be aware of:**

1. **Payment Method Validation**: Backend validates that payment method IDs exist in Stripe and belong to the customer.

2. **Duplicate Card Detection**: Backend prevents adding duplicate cards (same fingerprint).

3. **Guest Payment Requirements**: For unauthenticated payments, `guestEmail` must be provided and valid.

4. **Invoice Status**: Invoices must be in "open" status before payment. Draft invoices cannot be paid directly.

5. **Subscription Limits**: Users can only have one active subscription at a time.

6. **Payment Method for Subscriptions**: Custom UI subscription creation requires user to have a saved payment method.

7. **Plan Validation**: Price IDs must exist in Stripe and match available plans.

---

## Frontend Integration Notes

### Recommended FE Data Flow

1. **Card Management Flow**:

   ```javascript
   // 1. User enters card details in Stripe Elements
   // 2. Create payment method using Stripe.js
   // 3. Send payment method ID to /stripe/cards
   // 4. Display saved cards list
   // 5. Allow setting default card
   ```

2. **Payment Flow (Custom UI)**:

   ```javascript
   // 1. Create Payment Intent via /stripe/payments/intent
   // 2. Use client_secret with Stripe Elements
   // 3. Confirm payment on frontend
   // 4. Poll or verify payment status
   // 5. Show success/error message
   ```

3. **Payment Flow (Redirect)**:

   ```javascript
   // 1. Create Checkout Session via /stripe/payments/checkout
   // 2. Redirect user to session.url
   // 3. User completes payment on Stripe
   // 4. User redirected to successUrl/cancelUrl
   // 5. Verify session on success page
   ```

4. **Subscription Flow**:
   ```javascript
   // 1. Fetch available plans via /stripe/subscriptions/plans
   // 2. User selects plan
   // 3. Create checkout session or intent
   // 4. Complete subscription setup
   // 5. Verify subscription status
   // 6. Update UI based on subscription tier
   ```

### State Management Considerations

**Recommended State Structure:**

```typescript
interface StripeState {
  cards: {
    loading: boolean
    data: CardDocument[]
    error: string | null
  }
  payment: {
    intent: PaymentIntent | null
    session: CheckoutSession | null
    processing: boolean
    error: string | null
  }
  subscription: {
    current: Stripe.Subscription | null
    plans: PlanDefinition[]
    loading: boolean
    error: string | null
  }
  invoices: {
    data: Stripe.Invoice[]
    loading: boolean
    error: string | null
  }
}
```

### Edge Cases FE Must Handle

1. **Payment Method Errors**:
   - Card declined (handle 3D Secure)
   - Insufficient funds
   - Invalid card details
   - Network errors during payment

2. **Subscription Status Changes**:
   - Subscription cancelled but still active until period end
   - Payment failures (past_due status)
   - Trial period expiration
   - Upgrade/downgrade transitions

3. **Guest Payment Flow**:
   - Ensure `guestEmail` is provided for unauthenticated users
   - Handle email validation
   - Store guest payment information appropriately

4. **Webhook vs Polling**:
   - Webhook is source of truth for payment/subscription status
   - Use verify endpoints for immediate UX feedback
   - Implement polling as fallback if webhook fails

5. **Multiple Tabs/Devices**:
   - Handle concurrent payment attempts
   - Prevent duplicate subscriptions
   - Sync subscription status across devices

6. **Network Failures**:
   - Implement retry logic for network errors
   - Show user-friendly error messages
   - Allow user to retry failed operations

### Retry Logic, Debouncing, or Caching Suggestions

**Retry Logic:**

- Implement exponential backoff for 500 errors (server errors)
- Do NOT retry 400 errors (client errors)
- Maximum 3 retries for network failures
- For payment intents, retry confirmation if status is `requires_action`

**Debouncing:**

- Debounce card addition requests
- Debounce subscription plan fetches
- Debounce usage stats requests

**Caching:**

- Cache subscription plans (refresh every 5 minutes)
- Cache current subscription status (invalidate on status change)
- Cache saved cards (invalidate after add/delete)
- Use React Query, SWR, or similar for automatic caching

### Best Practices for Consuming This Module

1. **Stripe Elements Integration**:
   - Always use Stripe Elements for card collection (PCI compliance)
   - Never store full card details on your servers
   - Handle 3D Secure authentication flows

2. **Payment Confirmation**:
   - Always verify payment status after confirmation
   - Use webhooks for reliable payment processing
   - Show loading states during payment processing

3. **Subscription Management**:
   - Check subscription status before showing premium features
   - Handle subscription expiration gracefully
   - Show clear upgrade/downgrade options

4. **Error Handling**:
   - Parse Stripe error codes for user-friendly messages
   - Handle declined cards with actionable messages
   - Show retry options for failed payments

5. **Security**:
   - Never expose Stripe secret keys on frontend
   - Validate all user inputs before sending to API
   - Use HTTPS for all payment-related requests

---

## Error Handling Guide for FE

### Global Error Response Format

**Validation Errors** (from class-validator):

```typescript
interface ValidationErrorResponse {
  msg: string // Validation error message
  status: number // HTTP status code (usually 400)
  success: false // Always false for errors
  data: null // Always null for validation errors
}
```

**Business Logic Errors** (from service layer):

```typescript
interface BusinessErrorResponse {
  data: null | any // Usually null, may contain error details
  status: number // HTTP status code
  message: string // Human-readable error message
}
```

### How FE Should Map Errors to UI

**Error Status Code Mapping:**

| Status Code | UI Action                         | User Message                                   |
| ----------- | --------------------------------- | ---------------------------------------------- |
| `400`       | Show inline error                 | Display error message from response            |
| `401`       | Redirect to login / Refresh token | "Session expired. Please log in again."        |
| `402`       | Show payment error                | "Payment failed. Please try a different card." |
| `403`       | Show access denied                | "Access denied. Please upgrade your plan."     |
| `404`       | Show not found message            | "Resource not found."                          |
| `500`       | Show retry button                 | "Server error. Please try again."              |

**Error Message Mapping:**

| Backend Error Message                                  | Frontend Display                                        | Action                    |
| ------------------------------------------------------ | ------------------------------------------------------- | ------------------------- |
| `Invalid payment method`                               | "Card details are invalid. Please check and try again." | Highlight card input      |
| `A card with the same fingerprint already exists`      | "This card is already saved."                           | Show existing card        |
| `Guest email is required for unauthenticated payments` | "Please provide your email address."                    | Highlight email input     |
| `User already has an active subscription`              | "You already have an active subscription."              | Show current subscription |
| `Payment method is required for subscription`          | "Please add a payment method first."                    | Redirect to add card      |
| `Invoice is already paid`                              | "This invoice has already been paid."                   | Show invoice status       |
| `Invoice is not in open status`                        | "This invoice cannot be paid yet."                      | Show invoice status       |

### Common Mistakes & How to Avoid Them

1. **Not Handling Payment Intent Status**:

   ```javascript
   // ❌ Wrong: Only checking if payment intent exists
   const intent = await createPaymentIntent()
   showSuccess()

   // ✅ Correct: Check status and handle all states
   const intent = await createPaymentIntent()
   if (intent.status === 'requires_action') {
     // Handle 3D Secure
     await stripe.handleCardAction(intent.client_secret)
   } else if (intent.status === 'succeeded') {
     showSuccess()
   }
   ```

2. **Not Verifying Checkout Sessions**:

   ```javascript
   // ❌ Wrong: Assuming payment succeeded after redirect
   if (urlParams.get('session_id')) {
     showSuccess()
   }

   // ✅ Correct: Verify session status
   const sessionId = urlParams.get('session_id')
   const session = await verifySession(sessionId)
   if (session.payment_status === 'paid') {
     showSuccess()
   }
   ```

3. **Not Handling Guest Payments**:

   ```javascript
   // ❌ Wrong: Always requiring authentication
   const intent = await createPaymentIntent({ amount, currency, description })

   // ✅ Correct: Handle both authenticated and guest
   const intent = await createPaymentIntent({
     amount,
     currency,
     description,
     ...(isGuest ? { guestEmail } : {})
   })
   ```

4. **Not Checking Subscription Status**:

   ```javascript
   // ❌ Wrong: Assuming subscription is active
   if (subscription) {
     showPremiumFeatures()
   }

   // ✅ Correct: Check status
   if (subscription && subscription.status === 'active') {
     showPremiumFeatures()
   } else {
     showUpgradePrompt()
   }
   ```

5. **Not Handling Webhook Failures**:

   ```javascript
   // ❌ Wrong: Only relying on webhook
   // Webhook handles payment...

   // ✅ Correct: Use webhook + polling/verification
   // Webhook handles payment (source of truth)
   // Verify endpoint provides immediate UX feedback
   const session = await verifySession(sessionId)
   if (session.payment_status === 'paid') {
     showSuccess() // Immediate feedback
   }
   // Webhook will update database in background
   ```

---

## Example FE Integration

### Sample API Call (Fetch)

```javascript
// Add Card
async function addCard(token, paymentMethodId) {
  const response = await fetch('http://localhost:8080/stripe/cards', {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${token}`,
      'Content-Type': 'application/json'
    },
    body: JSON.stringify({ paymentMethodId })
  })

  if (!response.ok) {
    const error = await response.json()
    throw new Error(error.msg || error.message || 'Failed to add card')
  }

  return await response.json()
}

// Create Payment Intent
async function createPaymentIntent(
  token,
  amount,
  currency,
  description,
  guestEmail
) {
  const body = {
    amount,
    currency,
    description
  }

  if (guestEmail) {
    body.guestEmail = guestEmail
  }

  const response = await fetch('http://localhost:8080/stripe/payments/intent', {
    method: 'POST',
    headers: {
      Authorization: token ? `Bearer ${token}` : undefined,
      'Content-Type': 'application/json'
    },
    body: JSON.stringify(body)
  })

  if (!response.ok) {
    const error = await response.json()
    throw new Error(
      error.msg || error.message || 'Failed to create payment intent'
    )
  }

  return await response.json()
}

// Create Subscription Checkout
async function createSubscriptionCheckout(
  token,
  priceId,
  successUrl,
  cancelUrl
) {
  const response = await fetch(
    'http://localhost:8080/stripe/subscriptions/checkout',
    {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${token}`,
        'Content-Type': 'application/json'
      },
      body: JSON.stringify({ priceId, successUrl, cancelUrl })
    }
  )

  if (!response.ok) {
    const error = await response.json()
    throw new Error(
      error.msg || error.message || 'Failed to create subscription'
    )
  }

  return await response.json()
}
```

### Sample API Call (Axios)

```javascript
import axios from 'axios'

const api = axios.create({
  baseURL: 'http://localhost:8080',
  headers: {
    'Content-Type': 'application/json'
  }
})

// Add token interceptor
api.interceptors.request.use((config) => {
  const token = localStorage.getItem('token')
  if (token) {
    config.headers.Authorization = `Bearer ${token}`
  }
  return config
})

// Add Card
async function addCard(paymentMethodId) {
  const response = await api.post('/stripe/cards', { paymentMethodId })
  return response.data
}

// Get Cards
async function getCards() {
  const response = await api.get('/stripe/cards')
  return response.data
}

// Create Payment Intent
async function createPaymentIntent(amount, currency, description, guestEmail) {
  const response = await api.post('/stripe/payments/intent', {
    amount,
    currency,
    description,
    ...(guestEmail && { guestEmail })
  })
  return response.data
}

// Get Available Plans
async function getAvailablePlans() {
  const response = await api.get('/stripe/subscriptions/plans')
  return response.data
}
```

### Example Request Handling (React with Stripe Elements)

```typescript
import React, { useState } from 'react';
import { loadStripe } from '@stripe/stripe-js';
import { Elements, CardElement, useStripe, useElements } from '@stripe/react-stripe-js';

const stripePromise = loadStripe('pk_test_...'); // Your Stripe publishable key

function PaymentForm() {
  const [processing, setProcessing] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const stripe = useStripe();
  const elements = useElements();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!stripe || !elements) return;

    setProcessing(true);
    setError(null);

    try {
      // 1. Create payment method from card element
      const cardElement = elements.getElement(CardElement);
      const { paymentMethod, error: pmError } = await stripe.createPaymentMethod({
        type: 'card',
        card: cardElement!,
      });

      if (pmError) {
        setError(pmError.message || 'Failed to create payment method');
        setProcessing(false);
        return;
      }

      // 2. Create payment intent
      const intentResponse = await fetch('/stripe/payments/intent', {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          amount: 2000,
          currency: 'usd',
          description: 'Product purchase',
        }),
      });

      const intentData = await intentResponse.json();
      if (!intentResponse.ok) {
        throw new Error(intentData.msg || intentData.message || 'Failed to create payment intent');
      }

      // 3. Confirm payment
      const { error: confirmError } = await stripe.confirmCardPayment(
        intentData.data.client_secret,
        {
          payment_method: paymentMethod.id,
        }
      );

      if (confirmError) {
        setError(confirmError.message || 'Payment failed');
      } else {
        // Payment succeeded
        alert('Payment successful!');
      }
    } catch (err: any) {
      setError(err.message || 'An error occurred');
    } finally {
      setProcessing(false);
    }
  };

  return (
    <form onSubmit={handleSubmit}>
      <CardElement />
      {error && <div className="error">{error}</div>}
      <button type="submit" disabled={!stripe || processing}>
        {processing ? 'Processing...' : 'Pay $20.00'}
      </button>
    </form>
  );
}

function App() {
  return (
    <Elements stripe={stripePromise}>
      <PaymentForm />
    </Elements>
  );
}
```

### Example Success & Error Handling

```typescript
// Success handling
function handlePaymentSuccess(paymentIntent: Stripe.PaymentIntent) {
  if (paymentIntent.status === 'succeeded') {
    showNotification('Payment successful!', 'success')
    // Update UI, redirect, etc.
  } else if (paymentIntent.status === 'requires_action') {
    // Handle 3D Secure
    showNotification('Please complete authentication', 'info')
  }
}

// Error handling
function handlePaymentError(error: any) {
  if (error.response) {
    const { status, data } = error.response

    switch (status) {
      case 400:
        const errorMsg = data.msg || data.message || 'Invalid request'
        if (errorMsg.includes('Guest email')) {
          showError('Please provide your email address')
          highlightEmailInput()
        } else {
          showError(errorMsg)
        }
        break
      case 401:
        showError('Session expired. Please log in again.')
        redirectToLogin()
        break
      case 402:
        // Payment failed
        showError('Payment failed. Please try a different payment method.')
        break
      case 500:
        showError('Server error. Please try again later.')
        break
      default:
        showError(data.msg || data.message || 'An error occurred')
    }
  } else if (error.type === 'card_error') {
    // Stripe card error
    showError(error.message || 'Card error occurred')
  } else {
    showError('Network error. Please check your connection.')
  }
}
```

---

## Environment Variables & Config

### Required Environment Variables

| Variable                | Description                               | Example                            |
| ----------------------- | ----------------------------------------- | ---------------------------------- |
| `STRIPE_SECRET_KEY`     | Stripe secret key (from Stripe Dashboard) | `sk_test_...` or `sk_live_...`     |
| `STRIPE_WEBHOOK_SECRET` | Stripe webhook signing secret             | `whsec_...`                        |
| `JWT_SECRET`            | Secret key for JWT token signing          | `your-secret-key`                  |
| `MONGODB_URI`           | MongoDB connection string                 | `mongodb://localhost:27017/vidsso` |

### Optional Configs

| Variable             | Description                | Default             |
| -------------------- | -------------------------- | ------------------- |
| `FRONTEND_URL`       | Frontend URL for redirects | -                   |
| `STRIPE_API_VERSION` | Stripe API version         | `2025-10-29.clover` |

### Feature Flags

Currently, no feature flags are used for this module. All features are enabled by default if the required environment variables are set.

### Stripe Configuration

**Test Mode vs Live Mode:**

- Use `sk_test_...` keys for development/testing
- Use `sk_live_...` keys for production
- Webhook secrets are different for test and live modes

**Webhook Setup:**

1. Configure webhook endpoint in Stripe Dashboard
2. Set webhook URL: `https://your-api-domain.com/stripe/webhooks`
3. Subscribe to events: `checkout.session.completed`, `payment_intent.succeeded`, `invoice.paid`, `customer.subscription.updated`, etc.
4. Copy webhook signing secret to `STRIPE_WEBHOOK_SECRET`

---

## Changelog / Versioning

### Version History

**Current Version:** `1.0.0` (Initial Release)

#### v1.0.0 (Initial Release)

- Card management (add, get, delete, set default)
- Invoice creation and payment
- Payment Intent and Checkout Session support
- Subscription management (create, upgrade, downgrade, cancel, resume)
- Guest payment support
- Feature limits based on subscription tier
- Webhook integration for reliable payment processing

### Breaking Changes

**None** - This is the initial release.

### Future Enhancements (Planned)

- Payment method selection UI
- Subscription proration preview
- Invoice PDF generation
- Payment retry logic
- Subscription pause/resume
- Multi-currency support
- Tax calculation integration
- Coupon/discount code support

---

## Additional Resources

### Related Modules

- **User Module**: User authentication and Stripe customer management
- **Webhook Module**: Handles Stripe webhook events for reliable payment processing

### Stripe Documentation

- [Stripe API Reference](https://stripe.com/docs/api)
- [Stripe Elements](https://stripe.com/docs/stripe-js)
- [Stripe Checkout](https://stripe.com/docs/payments/checkout)
- [Stripe Subscriptions](https://stripe.com/docs/billing/subscriptions/overview)

### Support

For issues or questions:

1. Check this README first
2. Review Stripe Dashboard for payment/subscription status
3. Check webhook logs in Stripe Dashboard
4. Verify environment variables are set correctly
5. Check backend logs for detailed error information

---

**Last Updated:** 2024-01-15  
**Module Version:** 1.0.0  
**API Version:** 1.0
