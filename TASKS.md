Autonomous Implementation Roadmap

Execute each milestone in strict sequential order. Verify each checkbox before proceeding to the next item.

Phase 1: Foundation, App Shell & Supabase Auth

1.1 Project Initialization & PWA Scaffolding

Initialize a Vite + React + TypeScript application with Tailwind CSS.

Configure vite-plugin-pwa with service worker, web manifest, offline assets caching, and custom app icons (Kanwar POS).

Install dependencies: @supabase/supabase-js, lucide-react, zustand, dexie, html5-qrcode, clsx, tailwind-merge.

1.2 Supabase Client & Context

Create /src/lib/supabase.ts with environment variable assertions (VITE_SUPABASE_URL, VITE_SUPABASE_ANON_KEY).

Build AuthContext supporting standard email/password authentication and persistent session management.

1.3 Role-Based Access Control (RBAC) Guard

Implement route guards (OwnerRoute, StaffRoute).

Construct navigation layout with responsive sidebar: Cashier POS, Khata Ledger, Products, and Owner Audit views.

Phase 2: Database Setup, Triggers & Offline Client Architecture

2.1 Supabase DDL Execution

Execute the schema migrations from TECH_STACK.md: tables, enums, triggers, and RLS policies.

Verify atomic stock decrement trigger prevents negative stock levels via SQL test assertions.

Verify RLS blocks non-owner tokens from querying product_margins.

2.2 Dexie.js Client Database Design

Create /src/lib/db.ts configuring IndexedDB tables:

products (indexed by id, sku, barcode, name, category)

customers (indexed by id, phone, name, village)

sync_queue (indexed by client_order_id, status, created_at)

2.3 Catalog Hydration & Sync Engine

Implement initial catalog pull from Supabase into Dexie with timestamp-based delta sync.

Build background synchronization queue to replay offline orders when connectivity returns.

Phase 3: POS UI & Hardware Integration

3.1 Mobile Camera Barcode Scanner

Build /src/components/scanner/BarcodeScannerModal.tsx using html5-qrcode.

Configure automatic continuous detection, audio beep on scan, and haptic feedback.

Add hardware barcode scanner support via a global keydown buffer listener (auto-detecting CR/Enter delimiters).

3.2 Rapid Catalog Search & Filter

Create keyboard-accessible search palette (Cmd/Ctrl + K) filtering by brand, trade name, and technical composition.

Display batch number, expiry date, current stock, and package size badge (e.g., 500 ML, 50 KG Bag).

3.3 Shopping Cart State Machine (Zustand)

Implement /src/store/useCartStore.ts handling:

Adding items with fractional quantity increments.

Agricultural unit selection and subtotal calculations.

Out-of-stock validation against Dexie local stock.

Bill-level discount (% or flat ₹).

Phase 4: Checkout Engine, Khata Ledger & Invoicing

4.1 Multi-Mode Checkout Modal

Cash Mode: Tendered cash input with automated change calculation.

UPI Mode: Generate dynamic UPI payment string (upi://pay?pa=...&pn=KanwarEnterprises&am=...&cu=INR) and render it via QR code.

Khata Mode:

Customer search by phone number or village name (e.g., Sandhu, Fagu).

Real-time balance and credit limit validation.

Owner override modal if credit limit is exceeded.

4.2 Transaction Commit & Receipt Pipeline

Generate atomic transaction bundle (orders, order_items, optional khata_ledger entry).

Write to local Dexie sync_queue immediately and attempt optimistic background push to Supabase.

Build thermal print template (80mm / 58mm ESC-POS compatible CSS layout) displaying business details, batch numbers, expiry dates, GST breakdown, and customer balance.

Add one-click "Send Bill on WhatsApp" generator using pre-formatted wa.me URL schema.

4.3 Khata Ledger Management Dashboard

Build customer account ledger screen showing complete chronological spray-season purchase history.

Implement quick "Log Settlement Payment" dialog (supporting cash/bank transfer reductions against outstanding balance).

4.4 Owner Margin & Financial Audit View

Create owner-only report dashboard showing landed costs, gross margins per product category, daily cash/UPI reconciliation, and total outstanding Khata credit exposure.