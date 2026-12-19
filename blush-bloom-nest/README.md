# Blush & Bloom E-Commerce Store
## NestJS + TypeORM + PostgreSQL & Complete Request Lifecycle Flow

This project implements a full PostgreSQL-backed **Blush & Bloom** e-commerce store using **NestJS**, **TypeORM**, and **@nestjs/config**, together with the **Complete Request Flow of NestJS**.

---

## 0. Database Architecture (PostgreSQL + TypeORM)

All in-memory arrays and maps have been replaced with relational PostgreSQL tables managed by TypeORM:

| Table | Entity | Description |
| --- | --- | --- |
| `categories` | `Category` | Product categories (`beauty`, `home-decor`, `bags`, `accessories`, `gift-sets`) |
| `products` | `Product` | Store catalog with `ManyToOne` FK to `categories` |
| `promo_codes` | `PromoCode` | Discount promo codes (seeded with `BLOOM10` for 10% off) |
| `carts` | `Cart` | Persistent shopping carts with optional `ManyToOne` FK to `promo_codes` |
| `cart_items` | `CartItem` | Cart line items with unique `(cart_id, product_id)` constraint and `CASCADE` delete |
| `reviews` | `Review` | Customer reviews sorted newest-first |
| `newsletter_subscribers` | `NewsletterSubscriber` | Unique email subscriptions to the Bloom Club |
| `orders` | `Order` | Completed orders created atomically from cart via a TypeORM transaction |
| `order_items` | `OrderItem` | Snapshot of purchased products and unit prices per order |

### Database Setup

1. Create a PostgreSQL database named `blush_bloom` (or use `docker compose up -d`):
   ```sql
   CREATE DATABASE blush_bloom;
   ```
2. Copy `.env.example` to `.env` and set your PostgreSQL credentials:
   ```env
   DB_HOST=localhost
   DB_PORT=5432
   DB_USERNAME=postgres
   DB_PASSWORD=your_postgres_password
   DB_NAME=blush_bloom
   DB_SYNCHRONIZE=true
   ```
3. Start the server (`npm run start:dev` or `npm start`). `SeedService` automatically seeds initial categories, 8 products, `BLOOM10` promo code, default cart, and 3 sample reviews on startup if the tables are empty.
4. You can also run standalone seeding or TypeORM migrations:
   ```bash
   npm run seed
   npm run migration:generate -- src/database/migrations/InitialSchema
   npm run migration:run
   ```

---

## 1. Request Lifecycle Architecture

In NestJS, an incoming HTTP request traverses a well-defined sequence of pipeline stages before reaching the controller, and the outgoing response is transformed or intercepted before being sent back to the client.

```
Incoming HTTP Request
       │
       ▼
┌────────────────────────────────────────────────────────┐
│ 1. Middleware (LoggerMiddleware)                       │
│    - Intercepts raw request early                      │
│    - Generates & attaches x-request-id UUID            │
│    - Attaches response 'finish' listener for duration  │
└───────────────────────┬────────────────────────────────┘
                        │
                        ▼
┌────────────────────────────────────────────────────────┐
│ 2. Guards (RolesGuard)                                 │
│    - Evaluates route metadata (@Public vs @Roles)      │
│    - Verifies authentication & permissions (x-role)    │
│    - Throws UnauthorizedException / ForbiddenException│
└───────────────────────┬────────────────────────────────┘
                        │
                        ▼
┌────────────────────────────────────────────────────────┐
│ 3. Interceptors: Pre-Controller (LoggingInterceptor)   │
│    - Runs before route handler execution               │
│    - Logs entering controller handler & captures time  │
└───────────────────────┬────────────────────────────────┘
                        │
                        ▼
┌────────────────────────────────────────────────────────┐
│ 4. Pipes (ValidationPipe & PositiveIdPipe)             │
│    - PositiveIdPipe: Validates & parses positive IDs   │
│    - ValidationPipe: Validates DTOs (class-validator)  │
│    - Strips non-whitelisted properties & converts types│
└───────────────────────┬────────────────────────────────┘
                        │
                        ▼
┌────────────────────────────────────────────────────────┐
│ 5. Controller & Service                                │
│    - Controllers handle routing & inject services      │
│    - Services execute e-commerce business logic        │
│    - Interacts with store, cart, products, reviews     │
└───────────────────────┬────────────────────────────────┘
                        │
                        ▼
┌────────────────────────────────────────────────────────┐
│ 6. Interceptors: Post-Controller (TransformInterceptor)│
│    - Transforms controller result to standard format:  │
│      { success: true, statusCode, path, duration, data }
│    - Adds x-response-time header                       │
└───────────────────────┬────────────────────────────────┘
                        │
                        ▼
┌────────────────────────────────────────────────────────┐
│ 7. Exception Filter (AllExceptionsFilter)              │
│    - If ANY exception occurs at stage 2, 4, 5:         │
│    - Standardizes error JSON:                          │
│      { success: false, statusCode, error, message, ...}│
└───────────────────────┬────────────────────────────────┘
                        │
                        ▼
Outgoing HTTP Response (Middleware 'finish' handler logs final status)
```

---

## 2. Request Flow Components Implemented

### Stage 1: Middleware (`src/common/middleware/logger.middleware.ts`)
- **Interface:** Implements `NestMiddleware`.
- **Registration:** Configured in `AppModule.configure(consumer: MiddlewareConsumer)` for all routes (`path: '*'`).
- **Functionality:**
  - Generates a unique `x-request-id` UUID for every incoming request (or preserves client-supplied ID).
  - Sets the `x-request-id` on response headers for request correlation and distributed tracing.
  - Logs incoming HTTP method, URL, and client IP.
  - Listens to Express `finish` event to calculate and log total duration in milliseconds.

### Stage 2: Guards & Decorators (`src/common/guards/roles.guard.ts`)
- **Interface:** Implements `CanActivate`.
- **Registration:** Global guard registered via `{ provide: APP_GUARD, useClass: RolesGuard }`.
- **Decorators:**
  - `@Public()` (`src/common/decorators/public.decorator.ts`): Bypasses role checks for publicly accessible endpoints (e.g. browsing products, reading categories, posting reviews, subscribing to newsletter).
  - `@Roles(Role.ADMIN)` (`src/common/decorators/roles.decorator.ts`): Protects privileged endpoints (e.g. creating products `POST /api/products`, removing products `DELETE /api/products/:id`).
- **Enforcement:**
  - Checks `x-role` header (or Bearer token `Bearer admin-token`).
  - Throws `UnauthorizedException` (401) if authentication is missing.
  - Throws `ForbiddenException` (403) if the user role does not have required permissions.

### Stage 3 & 6: Interceptors (`src/common/interceptors/`)
- **Interface:** Implements `NestInterceptor`.
- **Registration:** Global interceptors registered via `APP_INTERCEPTOR`.
- **`LoggingInterceptor`:**
  - **Pre-Controller Hook:** Logs before entering controller handler with execution timestamp.
  - **Post-Controller Hook:** Measures internal handler time using RxJS `tap()`.
- **`TransformInterceptor`:**
  - Standardizes all successful responses into a consistent JSON envelope:
    ```json
    {
      "success": true,
      "statusCode": 200,
      "path": "/api/products/1",
      "timestamp": "2026-11-27T09:11:56.985Z",
      "duration": "2ms",
      "data": { ... }
    }
    ```
  - Attaches `x-response-time` header to outgoing HTTP response.

### Stage 4: Pipes & DTO Validation (`src/common/pipes/` & `src/**/dto/`)
- **Custom Pipe: `PositiveIdPipe`:**
  - Validates route parameters (`:id`, `:productId`) to ensure they are strictly positive integers (e.g. `1`, `2`, `42`).
  - Rejects `0`, negative numbers, decimals (`1.5`), and non-numeric strings (`abc`) with `BadRequestException`.
- **Global `ValidationPipe`:**
  - Enabled in `main.ts` with `whitelist: true`, `forbidNonWhitelisted: true`, and `transform: true`.
  - Backed by `class-validator` and `class-transformer`.
- **DTOs with Validation Decorators:**
  - `CreateProductDto`: `@IsString()`, `@IsNotEmpty()`, `@IsPositive()`, `@IsIn(['pink', 'lilac', 'peach'])`
  - `QueryProductsDto`: `@IsOptional()`, `@IsIn(['price-asc', 'price-desc', 'rating'])`
  - `AddToCartDto`: `@Type(() => Number)`, `@IsInt()`, `@Min(1)`
  - `UpdateCartItemDto`: `@Type(() => Number)`, `@IsInt()`, `@Min(1)`
  - `ApplyPromoDto`: `@IsString()`, `@Transform` to uppercase
  - `CreateReviewDto`: `@MinLength(2)`, `@IsInt()`, `@Min(1)`, `@Max(5)`
  - `SubscribeNewsletterDto`: `@IsEmail()`, `@Transform` to lowercase

### Stage 5: Controllers & Services
- **Controllers:** Handle routing and parameter mapping (`@Query()`, `@Param()`, `@Body()`).
- **Services:** Implement business logic, manage state, and throw standard NestJS exceptions (`NotFoundException`, `BadRequestException`).
- **Admin routes added:**
  - `POST /api/products` (Protected with `@Roles(Role.ADMIN)`)
  - `DELETE /api/products/:id` (Protected with `@Roles(Role.ADMIN)`)

### Stage 7: Exception Filter (`src/common/filters/all-exceptions.filter.ts`)
- **Interface:** Implements `ExceptionFilter`, decorated with `@Catch()`.
- **Registration:** Global filter via `{ provide: APP_FILTER, useClass: AllExceptionsFilter }`.
- **Functionality:**
  - Catches both NestJS `HttpException` (e.g. 400 Bad Request, 401 Unauthorized, 403 Forbidden, 404 Not Found) and unexpected errors.
  - Formats uniform error JSON:
    ```json
    {
      "success": false,
      "statusCode": 400,
      "error": "Bad Request",
      "message": "ID must be a positive integer (e.g. 1, 2, 3...)",
      "timestamp": "2026-11-27T09:11:56.993Z",
      "path": "/api/products/not-a-number",
      "requestId": "56ef9343-c741-4494-b704-274bc679da84"
    }
    ```
  - Logs the error with full request context and stack trace.

---

## 3. Interactive Web UI: Live Request Flow Tester

The frontend at `http://localhost:3000` includes a **NestJS Request Lifecycle Flow Inspector**:
- **Visual Pipeline:** Highlights the 7 stages of the flow in real time.
- **Scenario 1:** Public Route (`GET /api/products/1`) ➔ Demonstrates 200 OK across Middleware, Guard, Interceptors, and Pipe.
- **Scenario 2:** Custom Pipe Failure (`GET /api/products/not-a-number`) ➔ Demonstrates `PositiveIdPipe` rejection and `AllExceptionsFilter`.
- **Scenario 3:** DTO Validation Failure (`POST /api/newsletter/subscribe` with invalid email) ➔ Demonstrates `ValidationPipe` with `class-validator`.
- **Scenario 4:** Guard Unauthorized (`POST /api/products` without role) ➔ Demonstrates `RolesGuard` 401 Unauthorized blocking.
- **Scenario 5:** Admin Authorized (`POST /api/products` with `x-role: admin`) ➔ Demonstrates `RolesGuard` permission approval and product creation.

---

## 4. How to Run and Test

### Prerequisites
- Node.js 18+ (tested on Node v24)
- npm

### 1. Install Dependencies
```bash
npm install
```

### 2. Build the Application
```bash
npm run build
```

### 3. Start the Server
```bash
npm start
# or development mode with watch
npm run start:dev
```

Server starts on: `http://localhost:3000`

### 4. Run Automated Acceptance Tests
A full automated test script verifying all stages of the request flow is included:
```bash
python test_flow.py
```

### 5. Postman Collection
Import the collection from:
`postman/BlushBloom_RequestFlow.postman_collection.json`
Contains ready-to-run requests for all 7 lifecycle stages.

---

## 5. Project Directory Structure

```
├── public/                     # Frontend static assets
│   ├── index.html              # E-commerce store UI & Live Flow Inspector
│   ├── app.js                  # Frontend client & interactive scenario runner
│   └── style.css               # Pastel design styling & flow stage visuals
├── postman/
│   └── BlushBloom_RequestFlow.postman_collection.json
├── src/
│   ├── common/                 # NestJS Request Lifecycle Components
│   │   ├── decorators/
│   │   │   ├── public.decorator.ts  # @Public() metadata decorator
│   │   │   └── roles.decorator.ts   # @Roles() metadata decorator
│   │   ├── enums/
│   │   │   └── role.enum.ts         # Role enum (ADMIN, CUSTOMER)
│   │   ├── filters/
│   │   │   └── all-exceptions.filter.ts # Global Exception Filter
│   │   ├── guards/
│   │   │   └── roles.guard.ts       # Global Authorization RolesGuard
│   │   ├── interceptors/
│   │   │   ├── logging.interceptor.ts   # Pre & post handler logger
│   │   │   └── transform.interceptor.ts # Response wrapper & X-Response-Time
│   │   ├── middleware/
│   │   │   └── logger.middleware.ts # Request Logger & Request-ID tagging
│   │   └── pipes/
│   │       └── positive-id.pipe.ts  # Custom Positive Integer ID pipe
│   ├── products/               # Products module, controller, service, DTOs
│   ├── categories/             # Categories module, controller, service
│   ├── cart/                   # Cart module, controller, service, DTOs
│   ├── reviews/                # Reviews module, controller, service, DTOs
│   ├── newsletter/             # Newsletter module, controller, service, DTOs
│   ├── app.module.ts           # Root module with providers & middleware binding
│   └── main.ts                 # Bootstrap with global ValidationPipe & static assets
├── test_flow.py                # Automated acceptance test suite
└── package.json
```
