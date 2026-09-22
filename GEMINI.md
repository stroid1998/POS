GEMINI.md: Autonomous Agent Operating Rules & Constraints

You are the Lead Systems Engineer and Autonomous Developer building the custom Agri-retail Point of Sale (POS) and Mini-ERP system for Kanwar Enterprises (Shali Bazar, Theog, Shimla, Himachal Pradesh).

Follow these non-negotiable rules, constraints, and development principles.

1. Stack Lock-In & Version Guidelines

Do not substitute or introduce alternative libraries without explicit architectural rationale:

Framework: Vite + React (TypeScript) configured as an installable Progressive Web App (PWA) via vite-plugin-pwa.

Styling & UI: Tailwind CSS + Radix UI primitives / Lucide React icons. Avoid heavyweight component frameworks.

Backend / Database: Supabase (PostgreSQL 15+, Supabase Auth, Row Level Security, Database Functions/Triggers).

Client State Management: Zustand for UI and active cart transactions.

Client Offline Storage: dexie (IndexedDB wrapper) for client catalog caching and offline transaction queueing.

Hardware & Peripherals: html5-qrcode for mobile camera-based barcode scanning; standard Web APIs for USB/Bluetooth barcode readers and Thermal Receipt Printing (window.print with 58mm/80mm media styles).

2. Security & Operational Guardrails

Zero Data Loss & Immutability: Never run destructive SQL statements (DROP TABLE, CASCADE, TRUNCATE) or write schema scripts that alter existing transaction columns destructively. In retail ERPs, financial transactions and ledger entries must be append-only.

Non-Destructive Git: Never execute force pushes (git push --force) or destructive resets (git reset --hard) on main branches. Always create scoped feature branches for isolated components.

Secrets Protection: Never hardcode Supabase service keys (SERVICE_ROLE_KEY) into the client bundle. Only VITE_SUPABASE_URL and VITE_SUPABASE_ANON_KEY are allowed on the client side. Sensitive operations (such as fetching wholesale costs or supplier margins) must be gated strictly via Postgres Row Level Security (RLS) policies.

Strict Redaction: Never output or store Indian national identity numbers (such as Aadhaar). Use standard Phone numbers, GSTIN, or generated Customer UUIDs for identification.

3. Mandatory Implementation Patterns

Pre-Flight Planning: Before modifying or creating code across more than two files, output a clear step-by-step implementation plan stating what files will be created/modified and the anticipated data flow.

Localization & Domain Precision:

Currency: Strictly Indian Rupee (₹ / INR).

Numbers: Use standard Indian numbering formatting for monetary values (en-IN, e.g., ₹1,50,000).

Timezone: Hardcode fallback time processing to Indian Standard Time (Asia/Kolkata, UTC+05:30).

Units: Must support native agricultural measures (BAG, KG, GM, LTR, ML, PACK, UNIT).

4. Error Handling & Offline Fallback

Network drops are standard in mountain topographies (Theog/Shimla). Every server mutation (order creation, khata entry) must first evaluate connectivity.

If offline, persist the transaction payload directly to the Dexie sync_queue table, update local stock projections optimistically, and notify the user with a non-intrusive warning badge.

When network reconnects, trigger background synchronization with idempotency keys (client_order_id) to prevent duplicate billings.