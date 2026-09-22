PRD.md: Product Requirements Document

1. Executive Summary & Business Context

Kanwar Enterprises is an established agricultural retail business located in Shali Bazar, Theog (Shimla District, Himachal Pradesh). The business supplies high-grade apple orchard inputs, including fungicides, insecticides, micronutrients, bio-stimulants, pruning tools, and packing materials to local orchardists and farmers across Upper Shimla.

1.1 The Problem

Seasonal Credit (Khata) Delays: Apple farming operates on an annual credit cycle. Orchardists purchase inputs between February and July (spraying and growing season) and settle balances post-harvest (August to November) through fruit commission agents (Arhtiyas) or bank transfers. Paper notebooks result in uncollected debts, missing bills, and disputed interest/totals.

Batch & Expiry Regulations: The Insecticides Act (1968) and Seed Control Orders mandate tracking batch numbers, manufacturing dates, and expiration dates. Manual billing fails to track expiring pesticides.

Mountain Network Drops: Frequent internet outages in Theog halt standard web-based cloud billing systems.

Margin Opacity: The business owner needs to hide supplier purchase costs from counter staff while maintaining immediate visibility into net profits and distributor payables.

1.2 Target Goals

Transform Kanwar Enterprises into a modern mini-ERP running on low-cost hardware (cashier mobile phones and counter laptops).

$0 operational software cost using Supabase Free Tier, Vercel/Cloudflare Pages, and PWA capabilities.

Zero billing downtime during broadband disruptions.

Precise Khata accountability with SMS/WhatsApp invoice sharing.

2. User Roles & Personas

Counter Cashier (Staff):

Primary Device: Mobile Android Phone / Budget Counter PC.

Key Objectives: Fast product search, camera barcode scanning, multi-unit calculation, split billing (Cash/UPI/Khata).

Restrictions: Cannot see wholesale margins/cost prices; cannot delete bills; cannot edit customer credit limits.

Store Owner (Kanwar Ji):

Primary Device: Laptop / Mobile Device.

Key Objectives: Margin audit, distributor purchases, credit limit overrides, ledger reconciliation, stock adjustments.

Restrictions: Full administrative read/write access.

3. Core Functional Requirements & User Stories

3.1 Cashier Workflows (POS Terminal)

Story 1: Rapid Multi-Modal Input

As a Cashier, I want to scan pesticide bottles using my phone's camera (html5-qrcode) or type 3 characters of a brand/technical name (e.g., "Score", "Difenoconazole", "Urea") on my keyboard, so I can add items in under 2 seconds.

Story 2: Agricultural Unit Conversions

As a Cashier, I need to sell products in fractional or distinct packaging units (e.g., selling 5 Bags of 50kg Calcium Nitrate, or a 250ml bottle from a box), with automatic subtotal computation based on the selected package size.

Story 3: Multi-Payment & Khata Checkout

As a Cashier, I need to record payments across Cash, UPI (displaying dynamic UPI QR code with merchant VPA and bill total), or record the sale to the orchardist's Khata (Store Credit).

If Khata is selected, the system must display the customer's current balance and credit limit. If the transaction exceeds the credit limit, it must prompt for an Owner Override PIN.

3.2 Owner Workflows (Back Office & Audit)

Story 4: Hidden Margins & Wholesale Costs

As an Owner, I want purchase prices and distributor supplier margins stored separately and visible only under my authenticated session, so counter staff cannot reveal my profit margins to customers.

Story 5: Seasonal Khata Settlement & WhatsApp Receipts

As an Owner, I want to pull an orchardist's statement for the entire season (e.g., March to October), show all spray rounds purchased on credit, log lump-sum settlements, and generate a clickable WhatsApp link (https://wa.me/...) with a clean text summary.

Story 6: FEFO Expiry Management

As an Owner, I want the system to suggest older pesticide batches first (First-Expired, First-Out) during billing to avoid dead stock in the warehouse.

4. Out of Scope (MVP Deliberate Non-Goals)

Customer-facing public e-commerce store / shopping cart.

Paid automated WhatsApp Business Cloud API gateway (use free direct deep links instead).

Multi-store franchise routing (single location: Theog shop + warehouse only).

Complex payroll/employee attendance modules.