# Dukaan — Product Requirements Document

As of 2026-12-15. Sources: `Meeting_notes.pdf` (initial requirements meeting, 31 August 2026),
`Dukaan_Inventory_Management_System_Proposal.pdf` (proposal, 5 September 2026) and the client feedback
session of 20 December 2026 (Notion: "Feedback - 20th December"). Where they differ, the latest source
wins.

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

Three fixed roles (client feedback, 20 December 2026). Admin can do everything. Salesperson records and
edits sales. Warehouse looks after products and stock. Neither Salesperson nor Warehouse sees wholesale
prices, money or admin pages. Custom roles are out of scope. Salesperson expenses still need client
sign-off.

| Capability                                             | Admin | Salesperson     | Warehouse |
| ------------------------------------------------------ | ----- | --------------- | --------- |
| Log in                                                 | Yes   | Yes             | Yes       |
| Record a sale (scan, cash or online)                   | Yes   | Yes             | No        |
| Edit a recorded sale                                   | Yes   | Yes             | No        |
| Void a sale or a sale line                             | Yes   | No              | No        |
| Look up a product (name, barcode, retail price, stock) | Yes   | Yes             | Yes       |
| Add, edit, deactivate products; manage categories      | Yes   | No              | Yes       |
| Restock (add received stock)                           | Yes   | No              | Yes       |
| Adjust stock manually; stock page and history          | Yes   | No              | Yes       |
| See or set wholesale price and profit margin           | Yes   | No              | No        |
| Vendor bills, payments and ledger                      | Yes   | No              | No        |
| Record expenses                                        | Yes   | No (to confirm) | No        |
| Withdrawals, dashboard, reports, cash check            | Yes   | No              | No        |
| Manage users                                           | Yes   | No              | No        |

A product added by Warehouse has a wholesale price of 0 until an Admin sets it; the Admin's product list
flags products with a wholesale price of 0.

Users are created by an Admin. There is no public sign-up.

## 3. Scope

Version 1 covers one shop and the nine modules in section 4. Anything under "Out of scope" is a change
request with its own quote.

**In scope**

- Login with Admin, Salesperson and Warehouse roles
- Product catalogue with barcode, prices and margin
- Barcode lookup with a USB scanner that types like a keyboard
- Sales with several products per sale, paid cash or online
- Stock that updates from sales and purchases, with history
- Vendors, vendor bills, payments to vendors and a ledger with each vendor's balance
- Expenses
- Cash and online tracking, running balance and a daily cash check
- Dashboard and reports by day, week and month, with filters

**Out of scope**

| Area            | Excluded                                                                                                                                          |
| --------------- | ------------------------------------------------------------------------------------------------------------------------------------------------- |
| Selling online  | E-commerce, Shopify or WordPress, public ordering, payment gateways                                                                               |
| Platforms       | Native mobile apps, offline use, several branches or warehouses, stock transfers                                                                  |
| Data            | Historical migration, data cleaning, entering the catalogue for the client                                                                        |
| Sales and stock | Whole-bill discounts, damaged or expired stock workflows, product expiry dates (many products carry several at once)                              |
| Money           | Full accounting ledgers, FBR or tax integration                                                                                                   |
| Output          | Receipt layouts other than the one in FR-4.7; export formats other than Excel and PDF                                                             |
| Other           | Custom roles, advanced audit trail, camera scanning, scanner hardware, product photos, file storage, branding beyond FR-9.9 and the receipt logos |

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

- FR-2.1 Fields: name, barcode (optional), category (optional), quantity in stock, wholesale price, retail
  price, active flag.
  A barcode, when present, is exactly 13 digits (EAN-13) with a valid check digit, and unique among
  live products. Some products have no barcode.
- FR-2.2 Profit margin = retail − wholesale, shown in rupees and as a percentage of retail. Calculated,
  not stored.
- FR-2.3 Admin can add, edit, search and deactivate products. Products are never deleted, because past
  sales point to them. Search by name is fuzzy: it matches part of a name and tolerates small typos
  ("dairy milk" finds "Cadbury Dairy Milk 56g"). Search by barcode is exact.
- FR-2.4 Opening quantity is set when a product is added. After that, quantity changes only through
  sales, restocks, voids or a logged stock adjustment.
- FR-2.5 New stock is added from the Product page: the Admin enters the quantity received (and an
  optional note) and it is logged as a restock. Products are not linked to vendors.
- FR-2.6 An Admin can add a barcode to a product that has none, or change it, from Edit.
- FR-2.7 Each product has at most one category, picked from a dropdown in Add and Edit. The dropdown has a
  "+ New category" option. Categories are a list the Admin manages (rename, deactivate; never deleted).
  Starting list: Confectionery, Electronics, Stationery. The products list filters by category, including
  "Uncategorised".

Acceptance: two products with the same barcode cannot be saved; a 12-digit code or a 13-digit code with a
wrong check digit is refused; any number of products can have no barcode; a deactivated product cannot be
added to a new sale but still shows in old ones.

### 4.3 Barcode scanning

- FR-3.1 The sale screen keeps focus on a scan field. The USB scanner types the barcode and Enter.
- FR-3.2 A match adds the product to the sale, or adds 1 to its quantity if it is already there.
- FR-3.3 No match shows a clear message and lets the user search by name instead. Products without a
  barcode are always added to a sale by name search.
- FR-3.4 The lookup shows name, stock and retail price; Admins also see wholesale price and margin.

Acceptance: scanning the same item three times gives one line with quantity 3.

### 4.4 Sales

- FR-4.1 A sale has one or more lines. Each line keeps the product, quantity, and the unit retail price
  and unit cost at the time of sale.
- FR-4.2 The user picks the payment method: cash or online (account: see open question 2).
- FR-4.3 Completing a sale lowers stock for every line in one transaction. If any line has too little
  stock, nothing is saved and the user sees which product is short.
- FR-4.4 Each sale records who made it and when.
- FR-4.5 Anyone recording a sale (Admin or Salesperson) can give a discount on any line, in rupees off
  that line's total; the UI may take a % and convert it. A discount cannot exceed the line total. Unit
  prices themselves cannot be changed at the till. Line total = quantity × unit price − discount; the sale
  total is the sum of its line totals. The sale records who gave it (FR-4.4).
- FR-4.6 An Admin can void a whole sale, or a single line, with a reason. Voiding puts that stock back
  and lowers the sale total; voided lines stay visible, struck through. Sales are never deleted. The
  reason, who voided and when are kept on the void's sale adjustment (FR-4.10).
- FR-4.7 Receipt. The sale screen has a "Print receipt" checkbox, ticked by default; when ticked,
  completing a sale prints its receipt. Any sale can be reprinted from its detail page; a voided sale's
  reprint is stamped "VOID". Layout, for an 80 mm thermal printer:
  - Header: Habib Dukan logo and Habib University logo side by side (`public/brand/`), invoice number,
    date and time (Pakistan time), payment method, and who made the sale.
  - Lines: barcode, name, qty, retail price, line total. A discount column appears only when at least
    one line has a discount.
  - Footer: total discount (if any), total, "Thank you for shopping!", contact number.
- FR-4.8 Each sale gets a sequential invoice number (1, 2, 3…), shown as `#000123`, unique and never
  reused, including for voided sales. Numbers may skip after a sale that failed to save (for example,
  too little stock); a gap does not mean a sale is missing.
- FR-4.9 An Admin or Salesperson can edit a recorded sale, with no time limit: change a line's quantity
  or discount, add a line, or change the payment method. Every quantity stays 1 or more: removing a
  line is a void (FR-4.6), which only an Admin can do. Each edit needs a reason and records who made it
  and when. Stock moves by the difference (rule 3 still applies). An edited sale's reprint is marked
  "EDITED", and its detail page lists every edit.
- FR-4.10 Money from a void or edit (a refund, or extra collected) counts on the day of the void or
  edit, not the sale's original day, so past closing balances and cash checks never change. The user
  picks whether it is paid or refunded in cash or online.

Acceptance: a sale of 2 × A and 1 × B lowers A by 2 and B by 1; changing A's retail price later does not
change that sale's total; 2 × A at PKR 100 with a PKR 30 discount totals PKR 170. Voiding the A line
the next day puts 2 back into A's stock, lowers the sale total to B's line, and shows a PKR 170 refund on
the day of the void, not on the day of the sale.

### 4.5 Stock

- FR-5.1 The stock page lists current quantity per product, with search and a low-stock filter.
- FR-5.2 Every quantity change is recorded as a stock movement (sale, restock, void or adjustment) with
  date, user and amount.
- FR-5.3 An Admin can adjust stock with a reason (for example after a stock count). This is a simple
  correction, not a damaged-or-expired workflow.
- FR-5.4 Each product shows its movement history.

Acceptance: a product's current quantity always equals its opening quantity plus the sum of its
movements.

### 4.6 Vendors and purchases

A purchase is a vendor's bill: money owed, not stock. Stock comes in through restocks on the Product
page (FR-2.5).

- FR-6.1 Vendor fields: name, phone, notes.
- FR-6.2 A purchase (bill) has a vendor, bill date, invoice number (optional), total and a detail note.
  It has no product lines and does not change stock or wholesale prices.
- FR-6.3 An Admin records a payment to a vendor: date, amount, payment method (cash or online) and a
  detail note. A payment can cover part of a bill or several bills.
- FR-6.4 Each vendor has a ledger page: bills (+) and payments (−) in date order, each row with its
  running balance, and the total owed at the top. The balance is calculated, not stored.
- FR-6.5 The Vendors list shows each vendor's current balance.

Acceptance: a vendor with bills of PKR 10,000 and 4,000 and one payment of PKR 6,000 shows a balance of
PKR 8,000, and the ledger rows read 10,000, 14,000, 8,000.

### 4.7 Expenses

- FR-7.1 Fields: date, category, amount, payment method (cash or online), note. Cash and online expenses
  use the same categories.
- FR-7.2 Categories are a list the Admin manages. Starting list (from the client's sheet): Lunch, Auto,
  Rent, Others.

Acceptance: expenses for a day and for a chosen period are totalled correctly.

### 4.8 Money tracking

- FR-8.1 Separate totals for cash and online money: sales in; vendor payments, expenses and withdrawals
  out. A vendor bill moves no money until it is paid.
- FR-8.2 Running balance: each day starts from the previous day's closing balance, for cash and for
  online (formula in section 5, needs client sign-off).
- FR-8.3 Daily cash check: the Admin enters the cash counted (and optionally the online balance). The
  system shows expected, counted and the difference. It prints in the layout of the client's "Daily sales
  closing" sheet: each sale (cash or online), each expense, and totals.
- FR-8.4 An Admin records a withdrawal (the owner taking money out): date, amount, cash or online, and a
  note. A withdrawal is not an expense; it lowers the balance only.

Acceptance: with opening cash of PKR 5,000, cash sales of 12,000, cash expenses of 2,000 and a cash
withdrawal of 3,000, expected cash is PKR 12,000.

### 4.9 Dashboard and reports

- FR-9.1 Period switch: today, this week, this month, or a custom date range.
- FR-9.2 Three cards for the period, each split Cash / Online / Total:
  - Invoices: number of sales (voided sales not counted; edited sales counted once).
  - Sales: money in, net of refunds and extra amounts from voids and edits (matches the balance).
  - Expenses.

  Below them: discounts given, vendor payments, withdrawals, current cash and online balance, and profit
  (gross profit in rupees and as a % margin of sales). Every figure shows the change against the
  previous period of the same length (for example "▲ 12% vs last week").

- FR-9.3 Stock figures: products low on stock, top sellers by quantity, stock value at wholesale price.
  Category table: one row per category (and Uncategorised) with units sold, sales and profit margin for
  the period.
- FR-9.4 Products, Sales, Purchases and Expenses lists filter by date, product, vendor and payment method
  where they apply.
- FR-9.5 A sale's detail page shows its invoice number, lines, payment method and who made it, with a
  Reprint button.
- FR-9.6 Every list and report page has "Export to Excel" (.xlsx, the rows as filtered) and "Print / Save
  as PDF" (the browser's print).
- FR-9.7 Monthly sheet: one row per day with cash sales, online sales, total sale, cash expenses by
  category, total cash expense, total online expense, cash withdrawal, online withdrawal, and the cash
  and online running balance, then a totals row. Same layout as the client's sheet (Sheet1 of
  `October 2026.xlsx`), so they keep the format they know. The Purchases export follows their
  "Purchasing" sheet: Sr. no., date, description, bill no., amount, monthly total.
- FR-9.8 Sales by product: every product with, for the period, units sold, sales, gross profit and
  margin %. Sortable by any column; filterable by category.
- FR-9.9 Look: the current colours stay; the page background gets a light theme in the Habib Dukan maroon
  and gold from the logo.

Acceptance: dashboard totals for a sample week match a hand calculation the client checks before
go-live.

## 5. Data and business rules

Fourteen tables. Sales and purchases keep their own prices, so reports stay correct after a product's
price changes.

| Table           | Holds                          | Key fields                                                                                   |
| --------------- | ------------------------------ | -------------------------------------------------------------------------------------------- |
| User            | Staff who log in               | name, email, role (ADMIN, SALESPERSON, WAREHOUSE), active                                    |
| Product         | The catalogue                  | name, barcode? (13 digits, unique), category?, quantity, wholesalePrice, retailPrice, active |
| ProductCategory | The Admin's product categories | name (unique), active                                                                        |
| Sale            | One checkout                   | invoiceNumber, createdAt, user, paymentMethod, onlineAccount?, total, voidedAt?              |
| SaleItem        | A line on a sale               | sale, product, quantity, unitPrice, unitCost, discount, voidedAt?                            |
| SaleAdjustment  | A void or edit of a sale       | sale, amount (+ collected / − refunded), paymentMethod, reason, user, createdAt              |
| Vendor          | A supplier                     | name, phone, notes                                                                           |
| Purchase        | A vendor's bill                | vendor, billDate, invoiceNumber?, total, notes?, user                                        |
| VendorPayment   | Money paid to a vendor         | vendor, paidAt, amount, paymentMethod, notes?, user                                          |
| StockMovement   | Every change to a quantity     | product, change (+/−), type (SALE, RESTOCK, VOID, ADJUSTMENT), reference, user, note?        |
| Expense         | Money spent                    | date, category, amount, paymentMethod, note, user                                            |
| ExpenseCategory | The Admin's list of categories | name, active                                                                                 |
| Withdrawal      | Money the owner takes out      | withdrawnAt, amount, paymentMethod, note?, user                                              |
| CashCheck       | A daily count                  | date, countedCash, countedOnline?, expectedCash, expectedOnline, user                        |

**Rules**

1. Money is stored as whole rupees in integer columns, never floats.
2. A sale, restock, void or sale edit and its stock movements and adjustments save together in one `db.$transaction`, or not at all.
3. Stock never goes below zero. A sale that would do so is refused.
4. Products, sales, purchases and vendor payments are never deleted. Products are deactivated; sales are
   voided.
5. A vendor's balance = Σ its purchase totals − Σ its payments. Never stored.
6. SaleItem keeps the unit cost at the time of sale, so profit stays correct when wholesale prices change.
7. Days run on Pakistan time (UTC+5) for every daily, weekly and monthly total.

**Running balance** — cash and online tracked separately. Matches the formula in the client's own monthly
sheet (`October 2026.xlsx`), plus vendor payments:

```
closing = opening + sales in + sale adjustments − expenses paid − vendor payments − withdrawals
```

"Sales in" is sales made that day at their original totals; "sale adjustments" are that day's refunds
(−) and extra amounts collected (+) from voids and edits (FR-4.10). Day-one opening balance is entered by
the Admin. Each next day's opening is the previous day's closing.

**Profit estimate**

```
gross profit = Σ over sale lines of quantity × (unitPrice − unitCost) − discount
net estimate = gross profit − expenses for the period
```

An estimate, not accounting.

## 6. Non-functional requirements and technical approach

One Next.js app serves pages and server code, with Prisma on Supabase Postgres, hosted on Vercel.
Correctness and speed of entry come first.

| Area         | Requirement                                                                                                                                                                                                                                 |
| ------------ | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Speed        | Scan to line on screen < 1 s; any list or report page < 2 s with 3,000 products and a year of sales                                                                                                                                         |
| Devices      | Desktop first; usable on a laptop or tablet in current Chrome or Edge                                                                                                                                                                       |
| Printing     | 80 mm thermal receipt printer on the shop laptop, through the browser's print. Chrome on that laptop is set up once to print without the dialog (`--kiosk-printing`, printer set as default); without it, the dialog opens and Enter prints |
| Correctness  | Stock and money changes in DB transactions; totals checked against hand calculations before go-live                                                                                                                                         |
| Security     | Every Server Action and route checks session and role; role rules also in the DB; HTTPS only                                                                                                                                                |
| Errors       | Users see plain messages from constants; real errors logged on the server only                                                                                                                                                              |
| Data safety  | Supabase daily backups; no hard deletes of business records                                                                                                                                                                                 |
| Hosting      | Developer-managed Vercel and Supabase accounts, as in the proposal                                                                                                                                                                          |
| Availability | Needs internet; no offline mode                                                                                                                                                                                                             |

Code follows the layers in `agents/backend.md`: controllers → services (all business rules and transactions) →
repositories → Prisma. Inputs validated with Zod at the boundary.

**Auth:** Supabase Auth, with user-name login. Supabase Auth holds each password under a made-up email
(`<user name>@dukaan.local`); the `users` table holds the user name and role. Roles are checked in the
server code on every request.

**Support:** 30-day warranty after delivery, then PKR 7,500/month for up to 4 support hours.

## 7. Open questions for the client

Questions 1–4 block the database design; ask them first.

| #   | Question                                                                                                                     | Proposed default                      | Blocks                |
| --- | ---------------------------------------------------------------------------------------------------------------------------- | ------------------------------------- | --------------------- |
| 1   | ~~Is the running-balance formula in section 5 right?~~ Answered 20 Dec: matches their monthly sheet, plus withdrawals        | As written                            | —                     |
| 2   | Which online accounts are used (JazzCash, Easypaisa, a bank)? Track them separately?                                         | One "online" bucket                   | Sales, money tracking |
| 3   | Should Sales Staff record expenses?                                                                                          | No                                    | Users, expenses       |
| 4   | ~~Can a salesperson change a line's price at the till?~~ Answered 20 Dec: no, but anyone can give a line discount            | No                                    | —                     |
| 5   | ~~What barcode format do products use? Do some have none?~~ Answered 20 Dec: EAN-13 only; some have none                     | Barcode optional, 13 digits           | —                     |
| 6   | ~~Should a purchase update the product's wholesale price?~~ Answered 20 Dec: purchases have no product lines                 | No, Admin edits it                    | —                     |
| 7   | Low-stock alerts? One threshold or per product?                                                                              | One threshold, shown on the dashboard | Stock, dashboard      |
| 8   | Vendor invoice generation came up in the meeting; the proposal excludes custom invoices. Is the purchase detail page enough? | Purchase detail page only             | Purchases             |
| 9   | ~~Starting expense categories~~ Answered 20 Dec: Lunch, Auto, Rent, Others                                                   | Client to supply                      | —                     |
| 10  | Opening cash and online balances on go-live day                                                                              | Client to supply                      | Money tracking        |
| 11  | Domain name, if any                                                                                                          | Default Vercel address                | Launch                |

Also confirm: historical data migration is not needed.

## 8. Milestones (team proposal, not a client commitment)

| Weeks | Phase                        | Delivers                                                                   |
| ----- | ---------------------------- | -------------------------------------------------------------------------- |
| 1–2   | Setup and sign-off           | Auth, schema, roles; client answers open questions 1–4                     |
|       | **Gate**                     | Client signs off sales, stock and money rules                              |
| 3–5   | Products, scanning and sales | Catalogue, barcode lookup, multi-item sales that lower stock               |
| 6–7   | Stock, vendors and purchases | Restocks, stock history and adjustments, vendor bills, payments and ledger |
| 8–9   | Expenses and money tracking  | Expenses, cash and online balances, daily cash check                       |
| 10–11 | Dashboard and reports        | Daily, weekly, monthly figures; filters on every list page                 |
| 12–14 | Testing, fixes and go-live   | Client enters opening products; trial run at the shop                      |
|       | **Gate**                     | Client checks sample totals, then go-live                                  |

Each phase ends with a demo to the client.
