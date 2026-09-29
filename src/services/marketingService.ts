import { supabase } from '../lib/supabase';
import { db } from '../lib/db';
import { DiscountCode, LoyaltyPoint, Customer } from '../types/database';

export interface CampaignTemplate {
  id: string;
  title: string;
  season: 'DORMANT' | 'PINK_BUD' | 'PETAL_FALL' | 'FRUIT_GROWTH' | 'HARVEST' | 'GENERAL';
  target_audience: 'ALL_GROWERS' | 'HIGH_DENSITY' | 'LARGE_ORCHARDS' | 'KHATA_CUSTOMERS';
  channel: 'WHATSAPP' | 'SMS';
  message: string;
  estimated_reach?: number;
  created_at: string;
}

export const INITIAL_CAMPAIGNS: CampaignTemplate[] = [
  {
    id: 'camp-1',
    title: 'Dormant Spray & Tree Oil Advisory',
    season: 'DORMANT',
    target_audience: 'ALL_GROWERS',
    channel: 'WHATSAPP',
    message: '🍎 Kanwar Enterprises Theog: Dear Grower, temperature conditions are now optimal for Horticultural Mineral Oil (HMO) dormant spray to eliminate San Jose Scale. Stock available at Shali Bazar shop. Special 5% orchard discount with code: DORMANT26.',
    estimated_reach: 480,
    created_at: new Date().toISOString(),
  },
  {
    id: 'camp-2',
    title: 'Pink Bud Scab Protective Spray Alert',
    season: 'PINK_BUD',
    target_audience: 'ALL_GROWERS',
    channel: 'WHATSAPP',
    message: '⚠️ Apple Scab Warning: Intermittent rain forecast during pink bud stage. Ensure protective Mancozeb / Dodine spray within 48 hours. Genuine university-approved fungicides available at Kanwar Enterprises Theog. Call: 98160-XXXXX.',
    estimated_reach: 520,
    created_at: new Date().toISOString(),
  },
  {
    id: 'camp-3',
    title: 'High-Density Gala Foliar Calcium Advisory',
    season: 'FRUIT_GROWTH',
    target_audience: 'HIGH_DENSITY',
    channel: 'SMS',
    message: 'Kanwar Enterprises: Prevent bitter pit in your Spur & Gala apples with chelated Calcium + Boron foliar spray. Collect customized spray bundle today at Shali Bazar counter.',
    estimated_reach: 190,
    created_at: new Date().toISOString(),
  },
  {
    id: 'camp-4',
    title: 'Pre-Harvest Apple Khata Settlement Reward',
    season: 'HARVEST',
    target_audience: 'KHATA_CUSTOMERS',
    channel: 'WHATSAPP',
    message: '🎉 Kanwar Enterprises Mandi Reward: Clear your seasonal Khata invoice through Parala or Dhali Mandi vouchers and earn double Loyalty Points redeemable for winter nursery tools!',
    estimated_reach: 340,
    created_at: new Date().toISOString(),
  },
];

export const marketingService = {
  // ============================================================================
  // DISCOUNT & PROMO CODES
  // ============================================================================
  async getDiscountCodes(): Promise<DiscountCode[]> {
    try {
      if (navigator.onLine) {
        const { data, error } = await supabase
          .from('discount_codes')
          .select('*')
          .order('created_at', { ascending: false });

        if (!error && data) return data as DiscountCode[];
      }
      return [];
    } catch {
      return [];
    }
  },

  async createDiscountCode(
    codeData: Omit<DiscountCode, 'id' | 'times_used' | 'created_at'>
  ): Promise<DiscountCode> {
    const newCode: DiscountCode = {
      ...codeData,
      id: crypto.randomUUID(),
      times_used: 0,
      is_active: codeData.is_active ?? true,
      created_at: new Date().toISOString(),
    };

    if (navigator.onLine) {
      const { data, error } = await supabase
        .from('discount_codes')
        .insert([newCode])
        .select()
        .single();

      if (!error && data) return data as DiscountCode;
    }

    return newCode;
  },

  async toggleDiscountCode(id: string, is_active: boolean): Promise<void> {
    if (navigator.onLine) {
      await supabase.from('discount_codes').update({ is_active }).eq('id', id);
    }
  },

  async deleteDiscountCode(id: string): Promise<void> {
    if (navigator.onLine) {
      await supabase.from('discount_codes').delete().eq('id', id);
    }
  },

  async validateDiscountCode(
    codeStr: string,
    orderAmount: number
  ): Promise<{ valid: boolean; discountAmount: number; message?: string }> {
    try {
      const { data, error } = await supabase
        .from('discount_codes')
        .select('*')
        .eq('code', codeStr.trim().toUpperCase())
        .eq('is_active', true)
        .single();

      if (error || !data) {
        return { valid: false, discountAmount: 0, message: 'Invalid or inactive promo code.' };
      }

      const code = data as DiscountCode;

      // Check min order amount
      if (code.min_order_amount && orderAmount < code.min_order_amount) {
        return {
          valid: false,
          discountAmount: 0,
          message: `Minimum order amount of ₹${code.min_order_amount.toLocaleString('en-IN')} required for this coupon.`,
        };
      }

      // Check expiry date
      if (code.valid_to && new Date(code.valid_to) < new Date()) {
        return { valid: false, discountAmount: 0, message: 'This promo code has expired.' };
      }

      // Check usage limits
      if (code.usage_limit && (code.times_used ?? 0) >= code.usage_limit) {
        return { valid: false, discountAmount: 0, message: 'This coupon usage limit has been reached.' };
      }

      let discountAmount = 0;
      if (code.discount_type === 'PERCENTAGE') {
        discountAmount = Math.round((orderAmount * code.discount_value) / 100);
        if (code.max_discount_amount && discountAmount > code.max_discount_amount) {
          discountAmount = code.max_discount_amount;
        }
      } else {
        discountAmount = Math.min(code.discount_value, orderAmount);
      }

      return { valid: true, discountAmount, message: 'Coupon applied successfully!' };
    } catch {
      return { valid: false, discountAmount: 0, message: 'Unable to validate coupon.' };
    }
  },

  // ============================================================================
  // GROWER LOYALTY POINTS
  // ============================================================================
  async getCustomerLoyaltyLedger(customerId: string): Promise<LoyaltyPoint[]> {
    try {
      if (navigator.onLine) {
        const { data, error } = await supabase
          .from('loyalty_points')
          .select('*')
          .eq('customer_id', customerId)
          .order('created_at', { ascending: false });

        if (!error && data) return data as LoyaltyPoint[];
      }
      return [];
    } catch {
      return [];
    }
  },

  async getAllLoyaltySummaries(): Promise<
    Array<{ customer: Customer; totalPoints: number; lastActivity?: string }>
  > {
    try {
      const customers = await db.customers.toArray();
      let pointsMap: Record<string, { total: number; lastDate?: string }> = {};

      if (navigator.onLine) {
        const { data } = await supabase.from('loyalty_points').select('*');
        if (data) {
          data.forEach((p: LoyaltyPoint) => {
            if (!pointsMap[p.customer_id]) {
              pointsMap[p.customer_id] = { total: 0 };
            }
            if (p.transaction_type === 'EARNED' || p.transaction_type === 'ADJUSTED') {
              pointsMap[p.customer_id].total += Number(p.points);
            } else if (p.transaction_type === 'REDEEMED') {
              pointsMap[p.customer_id].total -= Number(p.points);
            }
            if (!pointsMap[p.customer_id].lastDate || p.created_at! > pointsMap[p.customer_id].lastDate!) {
              pointsMap[p.customer_id].lastDate = p.created_at;
            }
          });
        }
      }

      return customers.map((c) => ({
        customer: c,
        totalPoints: Math.max(0, pointsMap[c.id]?.total ?? 0),
        lastActivity: pointsMap[c.id]?.lastDate,
      }));
    } catch {
      return [];
    }
  },

  async adjustLoyaltyPoints(
    data: Omit<LoyaltyPoint, 'id' | 'created_at'>
  ): Promise<LoyaltyPoint> {
    const newEntry: LoyaltyPoint = {
      ...data,
      id: crypto.randomUUID(),
      created_at: new Date().toISOString(),
    };

    if (navigator.onLine) {
      const { data: inserted, error } = await supabase
        .from('loyalty_points')
        .insert([newEntry])
        .select()
        .single();

      if (!error && inserted) return inserted as LoyaltyPoint;
    }

    return newEntry;
  },

  // ============================================================================
  // ADVISORY & CAMPAIGN TEMPLATES
  // ============================================================================
  getCampaignTemplates(): CampaignTemplate[] {
    const saved = localStorage.getItem('kanwar_campaign_templates');
    if (saved) {
      try {
        return JSON.parse(saved);
      } catch {
        return INITIAL_CAMPAIGNS;
      }
    }
    return INITIAL_CAMPAIGNS;
  },

  saveCampaignTemplate(template: Omit<CampaignTemplate, 'id' | 'created_at'>): CampaignTemplate {
    const current = this.getCampaignTemplates();
    const created: CampaignTemplate = {
      ...template,
      id: `camp-${Date.now()}`,
      created_at: new Date().toISOString(),
    };
    const updated = [created, ...current];
    localStorage.setItem('kanwar_campaign_templates', JSON.stringify(updated));
    return created;
  },
};
