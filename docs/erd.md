# Dukaan: Entity Relationship Diagram

Source: `Dukaan_ Product Requirements Document.pdf` (7 December 2026), sections 2, 4 and 5.
This file is the source for `prisma/schema.prisma`.

Open questions 1–4 use the PRD's proposed defaults: the running-balance formula as written,
one "online" bucket, no expenses for Salespersons, and no price changes at the till.

## Diagram

```mermaid
erDiagram
    User ||--o{ Sale : "records"
    User |o--o{ Sale : "voids"
    User ||--o{ Purchase : "records"
    User ||--o{ Expense : "records"
    User ||--o{ StockMovement : "records"
    User ||--o{ CashCheck : "records"

    Sale ||--|{ SaleItem : "contains"
    Product ||--o{ SaleItem : "sold as"

    Vendor ||--o{ Purchase : "supplies"
    Purchase ||--|{ PurchaseItem : "contains"
    Product ||--o{ PurchaseItem : "bought as"

    Product ||--o{ StockMovement : "changed by"
    Sale |o--o{ StockMovement : "causes"
    Purchase |o--o{ StockMovement : "causes"

    ExpenseCategory ||--o{ Expense : "groups"

    User {
        uuid id PK
        text name
        text email UK
        Role role "ADMIN or SALESPERSON"
        boolean isActive "default true"
        timestamptz createdAt
    }

    Product {
        uuid id PK
        text name
        text barcode UK "required, as the scanner types it"
        int quantity "current stock, never below 0"
        int wholesalePrice "whole rupees"
        int retailPrice "whole rupees"
        boolean isActive "default true"
        timestamptz createdAt
        timestamptz updatedAt
    }

    Sale {
        uuid id PK
        timestamptz createdAt
        PaymentMethod paymentMethod "CASH or ONLINE"
        int total "whole rupees"
        uuid userId FK "who made the sale"
        timestamptz voidedAt "nullable"
        text voidReason "nullable"
        uuid voidedById FK "nullable, Admin who voided"
    }

    SaleItem {
        uuid id PK
        uuid saleId FK
        uuid productId FK
        int quantity "greater than 0"
        int unitPrice "retail price at time of sale"
        int unitCost "wholesale price at time of sale"
    }

    Vendor {
        uuid id PK
        text name
        text phone "nullable"
        text notes "nullable"
        timestamptz createdAt
    }

    Purchase {
        uuid id PK
        uuid vendorId FK
        date date "business date, Pakistan time"
        PaymentMethod paymentMethod "CASH or ONLINE"
        int total "whole rupees"
        uuid userId FK "who recorded it"
        timestamptz createdAt
    }

    PurchaseItem {
        uuid id PK
        uuid purchaseId FK
        uuid productId FK
        int quantity "greater than 0"
        int unitCost "whole rupees"
    }

    StockMovement {
        uuid id PK
        uuid productId FK
        int change "plus or minus, never 0"
        MovementType type "OPENING SALE PURCHASE VOID ADJUSTMENT"
        uuid saleId FK "nullable, set for SALE and VOID"
        uuid purchaseId FK "nullable, set for PURCHASE"
        text reason "nullable, required for ADJUSTMENT"
        uuid userId FK
        timestamptz createdAt
    }

    ExpenseCategory {
        uuid id PK
        text name UK
        boolean isActive "default true"
    }

    Expense {
        uuid id PK
        date date "business date, Pakistan time"
        uuid categoryId FK
        int amount "whole rupees, greater than 0"
        PaymentMethod paymentMethod "CASH or ONLINE"
        text note "nullable"
        uuid userId FK
        timestamptz createdAt
    }

    CashCheck {
        uuid id PK
        date date UK "one check per day"
        int countedCash
        int countedOnline "nullable"
        int expectedCash "snapshot at time of check"
        int expectedOnline "snapshot at time of check"
        uuid userId FK
        timestamptz createdAt
    }

    ShopSettings {
        int id PK "always 1, single row"
        date openingDate "go-live day"
        int openingCash "whole rupees"
        int openingOnline "whole rupees"
        int lowStockThreshold "one threshold for all products"
        timestamptz updatedAt
    }
```

## Enums

| Enum            | Values                                         |
| --------------- | ---------------------------------------------- |
| `Role`          | `ADMIN`, `SALESPERSON`                         |
| `PaymentMethod` | `CASH`, `ONLINE`                               |
| `MovementType`  | `OPENING`, `SALE`, `PURCHASE`, `VOID`, `ADJUSTMENT` |

## Tables

### User

Staff who log in. Created by an Admin; there is no public sign-up. Passwords are not stored
here: the auth provider holds them. If we choose Supabase Auth, `id` is the auth user's id.

### Product

| Field                             | Type        | Rule                                                                           |
| --------------------------------- | ----------- | ------------------------------------------------------------------------------ |
| `barcode`                         | text        | Required and unique. Text, not a number, so leading zeros and letters survive. |
| `quantity`                        | int         | `CHECK (quantity >= 0)`. Changes only through a stock movement.                |
| `wholesalePrice`, `retailPrice`   | int         | Whole rupees, `CHECK (>= 0)`.                                                  |
| `isActive`                        | boolean     | Products are deactivated, never deleted (past sales point to them).            |

Profit margin is calculated (`retailPrice − wholesalePrice`), not stored.

### Sale and SaleItem

- A sale has at least one item. `total` is the sum of `quantity × unitPrice`, set by the
  service when the sale is saved.
- `SaleItem.unitPrice` and `unitCost` are copied from the product at the time of sale, so
  later price changes never change old sales or their profit.
- A sale is voided, never deleted: `voidedAt`, `voidReason` and `voidedById` are set
  together, or all are null.

### Vendor, Purchase and PurchaseItem

- A purchase has at least one item. `total` is the sum of `quantity × unitCost`.
- Saving a purchase raises stock but does not change `Product.wholesalePrice`.

### StockMovement

Every change to a product's quantity is one row. For each product:

```
Product.quantity = SUM(StockMovement.change)
```

| Type         | `change` | `saleId` | `purchaseId` | `reason`  |
| ------------ | -------- | -------- | ------------ | --------- |
| `OPENING`    | + or 0   | null     | null         | optional  |
| `SALE`       | −        | set      | null         | null      |
| `VOID`       | +        | set      | null         | required  |
| `PURCHASE`   | +        | null     | set          | null      |
| `ADJUSTMENT` | + or −   | null     | null         | required  |

`OPENING` is the first movement for each product and records its opening quantity. It is the
only type that may be 0 (a product added with no stock).

### ExpenseCategory and Expense

Categories are a list the Admin manages. A category is deactivated, not deleted, so old
expenses keep their category.

### CashCheck

One per day. `expectedCash` and `expectedOnline` are saved at the time of the check, so the
record shows what the Admin saw even if a sale from that day is voided later.

### ShopSettings

A single row (`id = 1`, enforced with `CHECK (id = 1)`). It holds the go-live opening
balances for cash and online, and the low-stock threshold shown on the dashboard.

## Rules the database enforces

Prisma cannot write `CHECK` constraints, so these go into the first migration's SQL by hand,
before it is applied.

1. Money columns are `int` (whole rupees), never floats.
2. `Product.quantity >= 0`; prices `>= 0`; item quantities `> 0`; `Expense.amount > 0`.
3. `StockMovement.change <> 0`, except for `OPENING`; the link columns match the type
   (table above).
4. `Sale` void fields are all set or all null.
5. `ShopSettings.id = 1`.
6. Foreign keys use `ON DELETE RESTRICT`: business records are never hard-deleted.

## Indexes

Beyond primary keys and unique columns:

| Table           | Index                     | For                               |
| --------------- | ------------------------- | --------------------------------- |
| `Sale`          | `createdAt`               | Daily, weekly and monthly reports |
| `SaleItem`      | `saleId`, `productId`     | Sale detail, top sellers          |
| `PurchaseItem`  | `purchaseId`, `productId` | Purchase detail                   |
| `Purchase`      | `date`, `vendorId`        | Reports, vendor filter            |
| `StockMovement` | `(productId, createdAt)`  | A product's movement history      |
| `Expense`       | `date`, `categoryId`      | Reports, category filter          |

Search by product name needs no index: with about 3,000 products a full scan is fast.

## Rules the services enforce

These live in `server/services/`, inside one `db.$transaction` each:

- Completing a sale writes the `Sale`, its `SaleItem`s, one `SALE` movement per item, and
  lowers each product's quantity. If any product is short, nothing is saved.
- Voiding a sale writes one `VOID` movement per item and puts the stock back.
- Saving a purchase writes the `Purchase`, its `PurchaseItem`s, one `PURCHASE` movement per
  item, and raises each product's quantity.
- Adding a product writes the `Product` and its `OPENING` movement.
- Daily, weekly and monthly totals use Pakistan time (UTC+5).

## Still open

- When a sale from an earlier day is voided, does the void count against that day's balance
  or today's? The tables support either; the money-tracking service needs the answer.
