# StockMaster — Inventory Management System

StockMaster is a frontend-only inventory and warehouse operations demo for a fictional Nigerian business. It brings the product catalogue, multi-warehouse stock, procurement, sales fulfilment, transfers and stock movement history into one responsive workspace.

## Features

- **Operations dashboard:** stock units, cost-based inventory valuation, stock-health indicators, warehouse capacity, movement summaries, and operational shortcuts.
- **Product catalogue:** create, edit, search, filter, sort, paginate, export and remove products; manage SKU, barcode, pricing, supplier, category, reorder point and initial stock.
- **Categories, suppliers and warehouses:** searchable directories with CRUD forms, relationship-aware deletion checks, CSV export and detail pages for suppliers and warehouse sites.
- **Location inventory:** view on-hand, reserved and available quantities by product and warehouse; filter by warehouse and stock health.
- **Stock adjustments:** record increases, decreases, damaged goods and signed count corrections. Every adjustment updates inventory and adds a ledger entry. Initial quantities entered during product creation are also recorded as opening-stock movements.
- **Purchase orders:** create and edit draft orders, move orders through approval and ordering, then receive the full order into its chosen warehouse. Receipts update inventory and record stock movements. Partial receipt is not supported.
- **Sales orders:** create and edit draft/confirmed orders, progress fulfilment, and dispatch only when each warehouse has enough available stock.
- **Inter-warehouse transfers:** create and edit drafts, move through pending and in-transit states, then complete a transfer with matched source and destination inventory movements.
- **Movement ledger:** searchable, filterable history for receipts, sales, transfers and adjustments, with CSV export.
- **Reports:** cost valuation by category and warehouse, stock health, movement totals and CSV export.
- **Preferences:** configure the demo business label, display persona, default warehouse, stock-health buffer and notification preferences.
- **Local persistence:** data is versioned under `stockmaster:v1`. First run seeds fictional data; malformed saved data is reported without silently replacing it. Settings can restore the original sample workspace.
- **Responsive interface:** desktop navigation and tables adapt to tablet and mobile layouts, with a mobile navigation drawer and compact record cards.

## Technology

- React and Vite
- JavaScript (ES modules)
- Tailwind CSS
- React Router
- Lucide React
- Recharts
- Browser LocalStorage
- Node.js built-in test runner for data and workflow tests

## Sample workspace

The initial demo contains 10 product categories, 4 warehouses, 12 suppliers, 50 products, 58 product/location inventory rows, 15 purchase orders, 15 sales orders, 12 transfers and 50 stock movement records. All people, companies, prices and transaction records are fictional and use Nigerian locations and naira values.

Historical sample records are illustrative rather than a complete accounting reconciliation. Current inventory valuation is calculated from on-hand quantities and product cost prices; stock movements created during a workflow are recorded as new ledger entries.

## Run locally

Use a supported Node.js version and npm:

```bash
npm install
npm run dev
```

Vite prints a local URL after the development server starts.

## Test and build

```bash
npm test
npm run build
```

The automated tests cover sample data and references, product creation, stock adjustments, purchase receipt idempotence, insufficient-stock dispatch protection, transfer balance, deletion guards and LocalStorage validation/persistence.

## Application routes

| Route | Purpose |
| --- | --- |
| `/dashboard` | Operations overview |
| `/products` | Product catalogue |
| `/products/:productId` | Product detail, stock locations and movement history |
| `/categories` | Category directory |
| `/inventory` | Stock by product and warehouse |
| `/warehouses` | Warehouse directory |
| `/warehouses/:warehouseId` | Warehouse detail and stock |
| `/transfers` | Inter-warehouse transfer workflow |
| `/purchase-orders` | Supplier purchase workflow |
| `/suppliers` | Supplier directory |
| `/suppliers/:supplierId` | Supplier profile and purchasing history |
| `/sales-orders` | Sales fulfilment workflow |
| `/movements` | Stock movement ledger |
| `/reports` | Inventory analysis and exports |
| `/settings` | Local demo preferences and reset |

## Demo limitations

- This is a browser-only prototype. There is no backend, shared database, live sync or multi-user access.
- Demo personas and role labels are display preferences; real authentication and authorization are not implemented.
- No real barcode scanning, supplier integration, accounting, payment processing, shipping or external file storage is connected.
- Purchase receipts are all-or-nothing. The demo does not model partial receipt quantities or reservations against open sales orders.
- LocalStorage is tied to the current browser profile and device. Do not enter real business, customer, financial or sensitive data.
- CSV files are generated locally from the currently displayed demo data.

## AI-assisted development record

This project was built with an AI assistant using Copilot SDK in VS Code, following the portfolio owner’s project brief and the shared project standards.

- **Planning:** translated the requested inventory workflows, data volumes, constraints and visual direction into routes, records and implementation steps before coding.
- **Prompt engineering:** used the project brief as the primary specification and iterative follow-up prompts to constrain the work to a frontend-only, one-application implementation with realistic Nigerian demo data.
- **UI/UX design:** created an industrial warehouse command-centre direction with deep evergreen surfaces, lime status accents, compact operational typography, clear ledger information and responsive navigation.
- **Code generation:** generated the Vite/React foundation, data model and validation, LocalStorage service, transaction operations, reusable forms and tables, routes, dashboards and reports.
- **Debugging:** investigated build, browser and workflow issues during implementation. Browser checks exposed and led to fixes for product form warehouse mapping and a narrow-screen warehouse detail overflow.
- **Testing:** added Node tests for data integrity and stock workflows; ran the production build and exercised routes and key actions in the browser. Results are reported below only for checks actually run.
- **Review:** inspected the generated data operations and UI paths, strengthened transaction transitions and reference guards, and corrected issues found during automated and browser checks.
- **Portfolio owner’s contribution:** supplied the product requirements, frontend-only restrictions, technology choices, Nigerian demo-data context, workflow expectations and design direction, and directed the implementation scope.

## Verification record

Checks performed during this implementation:

- `npm test` — 9 tests passed.
- `npm run build` — production build succeeded.
- Browser route checks covered all application routes at a 375px mobile viewport and representative dashboard, catalogue, inventory, order, warehouse and report routes at 1280px; no page errors were observed.
- Browser workflows created a product, verified it remained after refresh, restored the sample workspace, recorded a stock adjustment and found its ledger entry, and created, approved, ordered and received a purchase order.

The historical ledger remains illustrative; the browser checks above verify the implemented demo flows, not a production inventory or accounting system.
