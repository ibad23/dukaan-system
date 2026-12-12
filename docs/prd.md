# Dukaan — Product Requirements Document

As of 2026-12-07. Sources: `Meeting_notes.pdf` (initial requirements meeting, 31 August 2026) and
`Dukaan_Inventory_Management_System_Proposal.pdf` (proposal, 5 September 2026). Where they differ, the
proposal is the agreed scope.

## 1. Overview

Dukaan, a shop at Habib University, gets one online system for products, stock, purchases, sales,
expenses and payments. It replaces the paper register and Excel file. Delivery is 12–14 weeks for one
shop and up to 3,000 products.

**Problem.** When the shop is busy, staff cannot record every transaction by hand. As a result, about the
last six months of records are incomplete. There is no central record, no quick way to check cash in
hand against what sales say it should be, and no dashboard.

**Goals**

1. Recording a sale is faster than writing it in the register, even at peak footfall.
2. Stock quantities update themselves from every sale and purchase.
3. The owner can check expected cash and online money against actual cash in hand and account balances.
4. The owner sees sales, expenses, payments, profit estimate and stock for any day, week or month.
5. Every transaction is kept, so history is complete from go-live onward.

**Success measures (proposed; to confirm with the client)**

| Measure                                                | Target                                 |
| ------------------------------------------------------ | -------------------------------------- |
| Time to record a 3-item sale with the scanner          | Under 15 seconds                       |
| Sales recorded in the system vs. sales made            | 100% from go-live                      |
| Stock shown vs. physical count (sample of 20 products) | Matches, apart from adjustments logged |
| Daily cash check                                       | Expected vs. counted cash shown daily  |

## 2. Users and roles

Two roles. Admin can do everything. Salesperson records sales and cannot see financial or admin pages.
Exact Salesperson permissions still need client sign-off; this table is the proposed default.

| Capability                                             | Admin | Salesperson     |
| ------------------------------------------------------ | ----- | --------------- |
| Log in                                                 | Yes   | Yes             |
| Record a sale (scan, cash or online)                   | Yes   | Yes             |
| Look up a product (name, barcode, retail price, stock) | Yes   | Yes             |
| Add, edit, deactivate products                         | Yes   | No              |
| See wholesale price and profit margin                  | Yes   | No              |
| Record purchases and manage vendors                    | Yes   | No              |
| Record expenses                                        | Yes   | No (to confirm) |
| Edit or void a recorded sale                           | Yes   | No              |
| Adjust stock manually                                  | Yes   | No              |
| Dashboard, reports, cash check                         | Yes   | No              |
| Manage users                                           | Yes   | No              |

Users are created by an Admin. There is no public sign-up.

## 3. Scope

Version 1 covers one shop and the nine modules in section 4. Anything under "Out of scope" is a change
request with its own quote.

**In scope**

- Login with Admin and Salesperson roles
- Product catalogue with barcode, prices and margin
- Barcode lookup with a USB scanner that types like a keyboard
- Sales with several products per sale, paid cash or online
- Stock that updates from sales and purchases, with history
- Vendors and purchases
- Expenses
- Cash and online tracking, running balance and a daily cash check
- Dashboard and reports by day, week and month, with filters

**Out of scope**

| Area            | Excluded                                                                                               |
| --------------- | ------------------------------------------------------------------------------------------------------ |
| Selling online  | E-commerce, Shopify or WordPress, public ordering, payment gateways                                    |
| Platforms       | Native mobile apps, offline use, several branches or warehouses, stock transfers                       |
| Data            | Historical migration, data cleaning, entering the catalogue for the client                             |
| Sales and stock | Returns, refunds, discounts, damaged or expired stock workflows                                        |
| Money           | Vendor balances and payables, full accounting ledgers, FBR or tax integration                          |
| Output          | Custom invoices, exports (Excel or PDF), printer integration                                           |
| Other           | Advanced audit trail, camera scanning, scanner hardware, product photos, file storage, custom branding |

**Assumptions**

- One shop, one stock database.
- About 1,500–1,800 products at launch, up to about 3,000.
- The client supplies the scanner, confirms the barcode format, and enters opening products, quantities
  and prices.
- The client approves the sales, stock, payment and report rules before they are built.
- Visual design is not a priority. Working correctly, fast entry and readable tables are.

## 4. Functional requirements

IDs (FR-x.y) are used in tickets and testing. Each module ends with an acceptance check.

### 4.1 Login and users

- FR-1.1 Users log in with a user name and password. Every page, route and Server Action checks the session.
- FR-1.2 An Admin creates, deactivates and resets the password of users, and sets each user's role.
- FR-1.3 Role rules from section 2 are enforced on the server and in the database, not only by hiding
  buttons.

Acceptance: a Salesperson who types the URL of a report page or calls its action directly is refused.

### 4.2 Product catalogue

- FR-2.1 Fields: name, barcode (unique), quantity in stock, wholesale price, retail price, active flag.
- FR-2.2 Profit margin = retail − wholesale, shown in rupees and as a percentage of retail. Calculated,
  not stored.
- FR-2.3 Admin can add, edit, search (by name or barcode) and deactivate products. Products are never
  deleted, because past sales point to them.
- FR-2.4 Opening quantity is set when a product is added. After that, quantity changes only through
  sales, purchases, voids or a logged stock adjustment.

Acceptance: two products with the same barcode cannot be saved; a deactivated product cannot be added to
a new sale but still shows in old ones.

### 4.3 Barcode scanning

- FR-3.1 The sale screen keeps focus on a scan field. The USB scanner types the barcode and Enter.
- FR-3.2 A match adds the product to the sale, or adds 1 to its quantity if it is already there.
- FR-3.3 No match shows a clear message and lets the user search by name instead.
- FR-3.4 The lookup shows name, stock and retail price; Admins also see wholesale price and margin.

Acceptance: scanning the same item three times gives one line with quantity 3.

### 4.4 Sales

- FR-4.1 A sale has one or more lines. Each line keeps the product, quantity, and the unit retail price
  and unit cost at the time of sale.
- FR-4.2 The user picks the payment method: cash or online (account: see open question 2).
- FR-4.3 Completing a sale lowers stock for every line in one transaction. If any line has too little
  stock, nothing is saved and the user sees which product is short.
- FR-4.4 Each sale records who made it and when.
- FR-4.5 Changing a line's price at the till: see open question 4. Discounts as a feature are out of
  scope.
- FR-4.6 An Admin can void a sale with a reason. Voiding puts the stock back. Sales are never deleted.

Acceptance: a sale of 2 × A and 1 × B lowers A by 2 and B by 1; changing A's retail price later does not
change that sale's total.

### 4.5 Stock

- FR-5.1 The stock page lists current quantity per product, with search and a low-stock filter.
- FR-5.2 Every quantity change is recorded as a stock movement (sale, purchase, void or adjustment) with
  date, user and amount.
- FR-5.3 An Admin can adjust stock with a reason (for example after a stock count). This is a simple
  correction, not a damaged-or-expired workflow.
- FR-5.4 Each product shows its movement history.

Acceptance: a product's current quantity always equals its opening quantity plus the sum of its
movements.

### 4.6 Vendors and purchases

- FR-6.1 Vendor fields: name, phone, notes.
- FR-6.2 A purchase has a vendor, date, payment method (cash or online), and lines of product, quantity
  and unit cost. The total is calculated.
- FR-6.3 Saving a purchase raises stock for every line in one transaction.
- FR-6.4 Saving a purchase does not change the product's wholesale price (see open question 6).

Acceptance: a purchase of 10 × A at PKR 50 raises A by 10 and shows a total of PKR 500.

### 4.7 Expenses

- FR-7.1 Fields: date, category, amount, payment method (cash or online), note.
- FR-7.2 Categories are a list the Admin manages.

Acceptance: expenses for a day and for a chosen period are totalled correctly.

### 4.8 Money tracking

- FR-8.1 Separate totals for cash and online money: sales in; purchases and expenses out.
- FR-8.2 Running balance: each day starts from the previous day's closing balance, for cash and for
  online (formula in section 5, needs client sign-off).
- FR-8.3 Daily cash check: the Admin enters the cash counted (and optionally the online balance). The
  system shows expected, counted and the difference.

Acceptance: with opening cash of PKR 5,000, cash sales of 12,000 and cash expenses of 2,000, expected
cash is PKR 15,000.

### 4.9 Dashboard and reports

- FR-9.1 Period switch: today, this week, this month, or a custom date range.
- FR-9.2 Figures for the period: total sales, sales count, cash in, online in, expenses, purchases,
  profit estimate, current cash and online balance.
- FR-9.3 Stock figures: products low on stock, top sellers by quantity, stock value at wholesale price.
- FR-9.4 Products, Sales, Purchases and Expenses lists filter by date, product, vendor and payment method
  where they apply.
- FR-9.5 A sale's detail page shows its lines, payment method and who made it.

Acceptance: dashboard totals for a sample week match a hand calculation the client checks before
go-live.

## 5. Data and business rules

Eleven tables. Sales and purchases keep their own prices, so reports stay correct after a product's
price changes.

| Table           | Holds                          | Key fields                                                                               |
| --------------- | ------------------------------ | ---------------------------------------------------------------------------------------- |
| User            | Staff who log in               | name, email, role (ADMIN, SALESPERSON), active                                           |
| Product         | The catalogue                  | name, barcode (unique), quantity, wholesalePrice, retailPrice, active                    |
| Sale            | One checkout                   | createdAt, user, paymentMethod, onlineAccount?, total, voidedAt?, voidReason?            |
| SaleItem        | A line on a sale               | sale, product, quantity, unitPrice, unitCost                                             |
| Vendor          | A supplier                     | name, phone, notes                                                                       |
| Purchase        | One delivery from a vendor     | vendor, date, paymentMethod, total, user                                                 |
| PurchaseItem    | A line on a purchase           | purchase, product, quantity, unitCost                                                    |
| StockMovement   | Every change to a quantity     | product, change (+/−), type (SALE, PURCHASE, VOID, ADJUSTMENT), reference, user, reason? |
| Expense         | Money spent                    | date, category, amount, paymentMethod, note, user                                        |
| ExpenseCategory | The Admin's list of categories | name, active                                                                             |
| CashCheck       | A daily count                  | date, countedCash, countedOnline?, expectedCash, expectedOnline, user                    |

**Rules**

1. Money is stored as whole rupees in integer columns, never floats.
2. A sale or purchase and its stock movements save together in one `db.$transaction`, or not at all.
3. Stock never goes below zero. A sale that would do so is refused.
4. Products, sales and purchases are never deleted. Products are deactivated; sales are voided.
5. SaleItem keeps the unit cost at the time of sale, so profit stays correct when wholesale prices change.
6. Days run on Pakistan time (UTC+5) for every daily, weekly and monthly total.

**Running balance (proposed; needs client sign-off)** — cash and online tracked separately:

```
closing = opening + sales in − expenses paid − purchases paid
```

Day-one opening balance is entered by the Admin. Each next day's opening is the previous day's closing.
Voided sales are excluded.

**Profit estimate**

```
gross profit = Σ over sale lines of quantity × (unitPrice − unitCost)
net estimate = gross profit − expenses for the period
```

An estimate, not accounting.

## 6. Non-functional requirements and technical approach

One Next.js app serves pages and server code, with Prisma on Supabase Postgres, hosted on Vercel.
Correctness and speed of entry come first.

| Area         | Requirement                                                                                         |
| ------------ | --------------------------------------------------------------------------------------------------- |
| Speed        | Scan to line on screen < 1 s; any list or report page < 2 s with 3,000 products and a year of sales |
| Devices      | Desktop first; usable on a laptop or tablet in current Chrome or Edge                               |
| Correctness  | Stock and money changes in DB transactions; totals checked against hand calculations before go-live |
| Security     | Every Server Action and route checks session and role; role rules also in the DB; HTTPS only        |
| Errors       | Users see plain messages from constants; real errors logged on the server only                      |
| Data safety  | Supabase daily backups; no hard deletes of business records                                         |
| Hosting      | Developer-managed Vercel and Supabase accounts, as in the proposal                                  |
| Availability | Needs internet; no offline mode                                                                     |

Code follows the layers in `agents/backend.md`: controllers → services (all business rules and transactions) →
repositories → Prisma. Inputs validated with Zod at the boundary.

**Auth:** Supabase Auth, with user-name login. Supabase Auth holds each password under a made-up email
(`<user name>@dukaan.local`); the `users` table holds the user name and role. Roles are checked in the
server code on every request.

**Support:** 30-day warranty after delivery, then PKR 7,500/month for up to 4 support hours.

## 7. Open questions for the client

Questions 1–4 block the database design; ask them first.

| #   | Question                                                                                                                     | Proposed default                       | Blocks                    |
| --- | ---------------------------------------------------------------------------------------------------------------------------- | -------------------------------------- | ------------------------- |
| 1   | Is the running-balance formula in section 5 right?                                                                           | As written                             | Money tracking, dashboard |
| 2   | Which online accounts are used (JazzCash, Easypaisa, a bank)? Track them separately?                                         | One "online" bucket                    | Sales, money tracking     |
| 3   | Should Sales Staff record expenses?                                                                                          | No                                     | Users, expenses           |
| 4   | Can a salesperson change a line's price at the till?                                                                         | No                                     | Sales                     |
| 5   | What barcode format do products use? Do some have none?                                                                      | Any text code; Admin types one if none | Products, scanning        |
| 6   | Should a purchase update the product's wholesale price?                                                                      | No, Admin edits it                     | Purchases                 |
| 7   | Low-stock alerts? One threshold or per product?                                                                              | One threshold, shown on the dashboard  | Stock, dashboard          |
| 8   | Vendor invoice generation came up in the meeting; the proposal excludes custom invoices. Is the purchase detail page enough? | Purchase detail page only              | Purchases                 |
| 9   | Starting expense categories                                                                                                  | Client to supply                       | Expenses                  |
| 10  | Opening cash and online balances on go-live day                                                                              | Client to supply                       | Money tracking            |
| 11  | Domain name, if any                                                                                                          | Default Vercel address                 | Launch                    |

Also confirm: historical data migration is not needed.

## 8. Milestones (team proposal, not a client commitment)

| Weeks | Phase                        | Delivers                                                     |
| ----- | ---------------------------- | ------------------------------------------------------------ |
| 1–2   | Setup and sign-off           | Auth, schema, roles; client answers open questions 1–4       |
|       | **Gate**                     | Client signs off sales, stock and money rules                |
| 3–5   | Products, scanning and sales | Catalogue, barcode lookup, multi-item sales that lower stock |
| 6–7   | Stock, vendors and purchases | Stock history and adjustments, purchases that raise stock    |
| 8–9   | Expenses and money tracking  | Expenses, cash and online balances, daily cash check         |
| 10–11 | Dashboard and reports        | Daily, weekly, monthly figures; filters on every list page   |
| 12–14 | Testing, fixes and go-live   | Client enters opening products; trial run at the shop        |
|       | **Gate**                     | Client checks sample totals, then go-live                    |

Each phase ends with a demo to the client.
