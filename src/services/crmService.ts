import { supabase } from '../lib/supabase';
import { db } from '../lib/db';
import { Lead, CrmInteraction, Customer, LeadStage } from '../types/database';

/**
 * Service handling CRM operations with online-first Supabase persistence
 * and resilient offline Dexie caching.
 */
export const crmService = {
  /**
   * Fetch all active leads
   */
  async getLeads(): Promise<Lead[]> {
    try {
      if (navigator.onLine) {
        const { data, error } = await supabase
          .from('leads')
          .select('*')
          .eq('is_active', true)
          .order('created_at', { ascending: false });

        if (!error && data) {
          // Sync to local Dexie cache
          await db.leads.bulkPut(data as Lead[]);
          return data as Lead[];
        }
      }
      // Offline fallback
      return await db.leads.filter((l) => l.is_active).toArray();
    } catch {
      return await db.leads.filter((l) => l.is_active).toArray();
    }
  },

  /**
   * Create a new lead
   */
  async createLead(leadData: Omit<Lead, 'id' | 'created_at' | 'updated_at'>): Promise<Lead> {
    const tempId = crypto.randomUUID();
    const newLead: Lead = {
      ...leadData,
      id: tempId,
      created_at: new Date().toISOString(),
      updated_at: new Date().toISOString(),
    };

    if (navigator.onLine) {
      try {
        const { data, error } = await supabase
          .from('leads')
          .insert([newLead])
          .select()
          .single();

        if (!error && data) {
          await db.leads.put(data as Lead);
          return data as Lead;
        }
      } catch (err) {
        console.warn('Network error saving lead, falling back to local queue:', err);
      }
    }

    // Offline mode: save locally and queue
    await db.leads.put(newLead);
    await db.sync_queue.add({
      client_order_id: tempId,
      endpoint: 'save_lead',
      payload: newLead,
      status: 'pending',
      retry_count: 0,
      created_at: new Date().toISOString(),
    });

    return newLead;
  },

  /**
   * Update lead stage or attributes
   */
  async updateLead(id: string, updates: Partial<Lead>): Promise<void> {
    const updatedPayload = {
      ...updates,
      updated_at: new Date().toISOString(),
    };

    // Update locally in Dexie
    await db.leads.update(id, updatedPayload);

    if (navigator.onLine) {
      try {
        await supabase.from('leads').update(updatedPayload).eq('id', id);
      } catch (err) {
        console.warn('Network error updating lead:', err);
      }
    }
  },

  /**
   * Log an interaction (call, visit, advisory, whatsapp)
   */
  async logInteraction(
    interaction: Omit<CrmInteraction, 'id' | 'created_at'>
  ): Promise<CrmInteraction> {
    const tempId = crypto.randomUUID();
    const newInteraction: CrmInteraction = {
      ...interaction,
      id: tempId,
      created_at: new Date().toISOString(),
    };

    await db.crm_interactions.put(newInteraction);

    if (navigator.onLine) {
      try {
        const { data, error } = await supabase
          .from('crm_interactions')
          .insert([newInteraction])
          .select()
          .single();

        if (!error && data) {
          return data as CrmInteraction;
        }
      } catch (err) {
        console.warn('Network error saving interaction:', err);
      }
    }

    return newInteraction;
  },

  /**
   * Fetch interactions for a specific lead
   */
  async getLeadInteractions(leadId: string): Promise<CrmInteraction[]> {
    try {
      if (navigator.onLine) {
        const { data, error } = await supabase
          .from('crm_interactions')
          .select('*')
          .eq('lead_id', leadId)
          .order('created_at', { ascending: false });

        if (!error && data) {
          await db.crm_interactions.bulkPut(data as CrmInteraction[]);
          return data as CrmInteraction[];
        }
      }
      return await db.crm_interactions.where('lead_id').equals(leadId).toArray();
    } catch {
      return await db.crm_interactions.where('lead_id').equals(leadId).toArray();
    }
  },

  /**
   * Convert a won Lead into an active Khata Customer
   */
  async convertLeadToCustomer(
    lead: Lead,
    customerOverrides?: {
      credit_limit?: number;
      credit_markup_percent?: number;
      mandi_name?: string;
    }
  ): Promise<Customer> {
    const customerId = crypto.randomUUID();
    const newCustomer: Customer = {
      id: customerId,
      name: lead.name,
      phone: lead.phone,
      village: lead.village || 'Theog',
      orchard_name: lead.orchard_name || null,
      credit_limit: customerOverrides?.credit_limit ?? 50000,
      current_balance: 0,
      credit_markup_percent: customerOverrides?.credit_markup_percent ?? 15,
      mandi_name: customerOverrides?.mandi_name || 'Bhattakuffar (Dhali) Mandi',
      arhtiya_name: null,
      is_active: true,
      created_at: new Date().toISOString(),
      updated_at: new Date().toISOString(),
    };

    // 1. Insert customer into Supabase & Dexie
    if (navigator.onLine) {
      const { data, error } = await supabase.from('customers').insert([newCustomer]).select().single();
      if (!error && data) {
        await db.customers.put(data as Customer);
      }
    } else {
      await db.customers.put(newCustomer);
    }

    // 2. Mark Lead as WON and record a conversion note
    await this.updateLead(lead.id, { stage: 'WON' as LeadStage });
    await this.logInteraction({
      lead_id: lead.id,
      customer_id: customerId,
      interaction_type: 'NOTE',
      summary: `Successfully converted lead to Khata Customer with initial credit limit ₹${newCustomer.credit_limit.toLocaleString('en-IN')}`,
    });

    return newCustomer;
  },

  /**
   * Bulk import leads from CSV/JSON parsed array
   */
  async importLeads(leadsToImport: Array<Omit<Lead, 'id' | 'created_at' | 'updated_at'>>): Promise<number> {
    const formattedLeads: Lead[] = leadsToImport.map((item) => ({
      ...item,
      id: crypto.randomUUID(),
      stage: item.stage || 'NEW',
      is_active: true,
      created_at: new Date().toISOString(),
      updated_at: new Date().toISOString(),
    }));

    if (navigator.onLine) {
      try {
        const { error } = await supabase.from('leads').insert(formattedLeads);
        if (!error) {
          await db.leads.bulkPut(formattedLeads);
          return formattedLeads.length;
        }
      } catch (err) {
        console.warn('Bulk import online failed, falling back locally:', err);
      }
    }

    // Save locally
    await db.leads.bulkPut(formattedLeads);
    return formattedLeads.length;
  },
};
