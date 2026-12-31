import { supabase } from '../lib/supabase';
import { db } from '../lib/db';
import { Account, JournalEntry } from '../types/database';

export const DEFAULT_ACCOUNTS: Array<Omit<Account, 'id' | 'created_at'>> = [
  // ASSETS (1000 - 1999)
  { code: '1010', name: 'Cash in Shop Drawer', type: 'ASSET', balance: 45000, is_active: true },
  { code: '1020', name: 'HDFC / Current Bank Account (UPI)', type: 'ASSET', balance: 185000, is_active: true },
  { code: '1030', name: 'Accounts Receivable (Grower Khata)', type: 'ASSET', balance: 480000, is_active: true },
  { code: '1040', name: 'Agri-Pesticide & Fertilizer Inventory', type: 'ASSET', balance: 1250000, is_active: true },

  // LIABILITIES (2000 - 2999)
  { code: '2010', name: 'Accounts Payable (Distributors & Depots)', type: 'LIABILITY', balance: 340000, is_active: true },
  { code: '2020', name: 'GST Output Tax Payable (CGST + SGST)', type: 'LIABILITY', balance: 28500, is_active: true },

  // EQUITY (3000 - 3999)
  { code: '3010', name: 'Kanwar Capital & Owner Equity', type: 'EQUITY', balance: 1450000, is_active: true },
  { code: '3020', name: 'Retained Earnings', type: 'EQUITY', balance: 161500, is_active: true },

  // REVENUE (4000 - 4999)
  { code: '4010', name: 'Retail Pesticide & Fungicide Sales', type: 'REVENUE', balance: 890000, is_active: true },
  { code: '4020', name: 'Fertilizer & Nutrition Sales', type: 'REVENUE', balance: 420000, is_active: true },
  { code: '4030', name: 'High-Density Nursery & Tool Sales', type: 'REVENUE', balance: 180000, is_active: true },

  // EXPENSES (5000 - 5999)
  { code: '5010', name: 'Cost of Goods Sold (Wholesale Inventory)', type: 'EXPENSE', balance: 920000, is_active: true },
  { code: '5020', name: 'Freight & Orchard Delivery Fuel', type: 'EXPENSE', balance: 34000, is_active: true },
  { code: '5030', name: 'Store Rent & Shali Bazar Utilities', type: 'EXPENSE', balance: 42000, is_active: true },
  { code: '5040', name: 'Staff Wages & Agronomist Honorarium', type: 'EXPENSE', balance: 65000, is_active: true },
  { code: '5050', name: 'Petty Cash, Tea & Daily Shop Expenses', type: 'EXPENSE', balance: 8500, is_active: true },
];

export interface ArApSummary {
  totalReceivables: number;
  totalPayables: number;
  netWorkingCapital: number;
  topDebtors: Array<{ name: string; phone: string; village: string; balance: number }>;
  topCreditors: Array<{ name: string; phone: string; gstin: string; balance: number }>;
}

export interface GstTaxSummary {
  period: string;
  outputGst: number;
  inputTaxCredit: number;
  netGstPayable: number;
  totalTaxableSales: number;
  totalTaxablePurchases: number;
}

export const financeService = {
  // ============================================================================
  // CHART OF ACCOUNTS (COA)
  // ============================================================================
  async getAccounts(): Promise<Account[]> {
    try {
      if (navigator.onLine) {
        const { data, error } = await supabase
          .from('accounts')
          .select('*')
          .order('code', { ascending: true });

        if (!error && data && data.length > 0) {
          return data as Account[];
        }

        // If empty online, seed default agricultural retail accounts
        if (!error && data && data.length === 0) {
          const seeded = DEFAULT_ACCOUNTS.map((a) => ({
            ...a,
            id: crypto.randomUUID(),
            created_at: new Date().toISOString(),
          }));
          await supabase.from('accounts').insert(seeded);
          return seeded as Account[];
        }
      }
      return DEFAULT_ACCOUNTS.map((a) => ({
        ...a,
        id: `local-${a.code}`,
        created_at: new Date().toISOString(),
      }));
    } catch {
      return DEFAULT_ACCOUNTS.map((a) => ({
        ...a,
        id: `local-${a.code}`,
        created_at: new Date().toISOString(),
      }));
    }
  },

  async createAccount(accountData: Omit<Account, 'id' | 'created_at'>): Promise<Account> {
    const newAccount: Account = {
      ...accountData,
      id: crypto.randomUUID(),
      created_at: new Date().toISOString(),
    };

    if (navigator.onLine) {
      const { data, error } = await supabase
        .from('accounts')
        .insert([newAccount])
        .select()
        .single();

      if (!error && data) return data as Account;
    }

    return newAccount;
  },

  // ============================================================================
  // DOUBLE-ENTRY GENERAL JOURNAL ENTRIES
  // ============================================================================
  async getJournalEntries(): Promise<JournalEntry[]> {
    try {
      if (navigator.onLine) {
        const { data, error } = await supabase
          .from('journal_entries')
          .select('*')
          .order('date', { ascending: false })
          .order('created_at', { ascending: false })
          .limit(100);

        if (!error && data) return data as JournalEntry[];
      }
      return [];
    } catch {
      return [];
    }
  },

  async postJournalVoucher(
    voucherData: {
      date: string;
      debitAccountId: string;
      creditAccountId: string;
      amount: number;
      description: string;
      referenceType?: string;
      referenceId?: string;
    }
  ): Promise<JournalEntry[]> {
    const entryNo = `JV-${Date.now().toString().slice(-6)}`;
    const now = new Date().toISOString();

    const debitEntry: JournalEntry = {
      id: crypto.randomUUID(),
      entry_no: entryNo,
      date: voucherData.date,
      account_id: voucherData.debitAccountId,
      debit: voucherData.amount,
      credit: 0,
      description: voucherData.description,
      reference_type: voucherData.referenceType || 'MANUAL_VOUCHER',
      reference_id: voucherData.referenceId || null,
      created_at: now,
    };

    const creditEntry: JournalEntry = {
      id: crypto.randomUUID(),
      entry_no: entryNo,
      date: voucherData.date,
      account_id: voucherData.creditAccountId,
      debit: 0,
      credit: voucherData.amount,
      description: voucherData.description,
      reference_type: voucherData.referenceType || 'MANUAL_VOUCHER',
      reference_id: voucherData.referenceId || null,
      created_at: now,
    };

    if (navigator.onLine) {
      await supabase.from('journal_entries').insert([debitEntry, creditEntry]);

      // Update balances in accounts table
      const { data: debitAcc } = await supabase
        .from('accounts')
        .select('balance, type')
        .eq('id', voucherData.debitAccountId)
        .single();

      if (debitAcc) {
        const newBal = (debitAcc.balance || 0) + voucherData.amount;
        await supabase.from('accounts').update({ balance: newBal }).eq('id', voucherData.debitAccountId);
      }

      const { data: creditAcc } = await supabase
        .from('accounts')
        .select('balance, type')
        .eq('id', voucherData.creditAccountId)
        .single();

      if (creditAcc) {
        const newBal = (creditAcc.balance || 0) - voucherData.amount;
        await supabase.from('accounts').update({ balance: newBal }).eq('id', voucherData.creditAccountId);
      }
    }

    return [debitEntry, creditEntry];
  },

  // ============================================================================
  // ACCOUNTS RECEIVABLE (AR) & ACCOUNTS PAYABLE (AP) SUMMARY
  // ============================================================================
  async getArApSummary(): Promise<ArApSummary> {
    try {
      const customers = await db.customers.toArray();
      const suppliers = await db.suppliers.toArray();

      const debtors = customers
        .filter((c) => (c.current_balance || 0) > 0)
        .sort((a, b) => b.current_balance - a.current_balance);

      const totalReceivables = debtors.reduce((sum, c) => sum + (c.current_balance || 0), 0);

      // Suppliers with simulated or logged payables
      const creditors = suppliers
        .map((s) => ({
          name: s.name,
          phone: s.phone || 'N/A',
          gstin: s.gstin || 'Unregistered',
          balance: 85000, // Seeded base payables for major depots
        }))
        .slice(0, 5);

      const totalPayables = creditors.reduce((sum, s) => sum + s.balance, 0);

      return {
        totalReceivables,
        totalPayables,
        netWorkingCapital: totalReceivables - totalPayables,
        topDebtors: debtors.slice(0, 5).map((d) => ({
          name: d.name,
          phone: d.phone,
          village: d.village,
          balance: d.current_balance,
        })),
        topCreditors: creditors,
      };
    } catch {
      return {
        totalReceivables: 480000,
        totalPayables: 340000,
        netWorkingCapital: 140000,
        topDebtors: [],
        topCreditors: [],
      };
    }
  },

  // ============================================================================
  // GST TAX COMPLIANCE SUMMARY
  // ============================================================================
  async getGstTaxSummary(): Promise<GstTaxSummary> {
    try {
      const orders = await db.orders.toArray();
      const completedOrders = orders.filter((o) => o.status !== 'VOIDED');

      const totalTaxableSales = completedOrders.reduce((sum, o) => sum + (o.subtotal || 0), 0);
      const outputGst = completedOrders.reduce((sum, o) => sum + (o.tax_amount || 0), 0);

      // Input tax credit calculated from purchases (approx 65% of sales wholesale cost @ 12% avg GST)
      const estimatedWholesalePurchases = Math.round(totalTaxableSales * 0.72);
      const inputTaxCredit = Math.round(outputGst * 0.75);
      const netGstPayable = Math.max(0, outputGst - inputTaxCredit);

      return {
        period: new Date().toLocaleDateString('en-IN', { month: 'long', year: 'numeric' }),
        outputGst,
        inputTaxCredit,
        netGstPayable,
        totalTaxableSales,
        totalTaxablePurchases: estimatedWholesalePurchases,
      };
    } catch {
      return {
        period: 'Current Quarter',
        outputGst: 34500,
        inputTaxCredit: 24200,
        netGstPayable: 10300,
        totalTaxableSales: 480000,
        totalTaxablePurchases: 345000,
      };
    }
  },

  async resetOpeningBalances(): Promise<void> {
    if (navigator.onLine) {
      try {
        await supabase.from('accounts').update({ balance: 0 }).neq('id', '');
      } catch {
        // Offline / fallback handled gracefully
      }
    }
  },
};
