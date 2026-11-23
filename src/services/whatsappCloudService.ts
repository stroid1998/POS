/**
 * WhatsApp Cloud API & Automated Dunning Scheduler
 * Direct B2B message dispatching for Meta WhatsApp Business Platform,
 * Gupshup, and Interakt webhook gateways.
 */

import { Customer } from '../types/database';
import { getStoreSettings } from '../lib/settings';
import { buildSafeUpiUri, sanitizeIndianPhone } from '../lib/safeLinks';
import { formatINR } from '../lib/utils';

export type DunningEscalationLevel = 'STAGE_1_GENTLE' | 'STAGE_2_REMINDER' | 'STAGE_3_FINAL_NOTICE';

export interface OutboundWhatsAppPayload {
  messaging_product: 'whatsapp';
  to: string; // Sanitized phone number with 91 prefix
  type: 'template' | 'text';
  text?: {
    body: string;
  };
  template?: {
    name: string;
    language: { code: string };
    components: any[];
  };
}

export class WhatsAppCloudService {
  /**
   * Determine dunning stage based on days overdue
   */
  public getDunningStage(daysOverdue: number): DunningEscalationLevel {
    if (daysOverdue > 60) return 'STAGE_3_FINAL_NOTICE';
    if (daysOverdue > 21) return 'STAGE_2_REMINDER';
    return 'STAGE_1_GENTLE';
  }

  /**
   * Format automated dunning message body with NPCI UPI QR / payment intent
   */
  public formatDunningMessage(
    customer: Customer,
    daysOverdue: number,
    storeSettings?: any
  ): { stage: DunningEscalationLevel; message: string; upiLink: string } {
    const settings = storeSettings || getStoreSettings();
    const storeName = settings.store_name || 'Retail Store';
    const dueAmt = Math.round(customer.current_balance || 0);
    const stage = this.getDunningStage(daysOverdue);

    const upiLink = settings.upi_vpa
      ? buildSafeUpiUri({
          vpa: settings.upi_vpa,
          name: storeName,
          amountRupees: dueAmt,
          note: `Khata Settlement - ${customer.name}`,
        })
      : '';

    let message = '';

    if (stage === 'STAGE_1_GENTLE') {
      message = `Namaste ${customer.name} Ji,\n\nThis is a friendly statement update from *${storeName}*.\nYour current season Khata balance is *${formatINR(dueAmt)}*.\n\nYou can pay easily via UPI using this link:\n${upiLink || settings.upi_vpa || 'Store Counter'}\n\nThank you for your ongoing partnership!`;
    } else if (stage === 'STAGE_2_REMINDER') {
      message = `⚠️ *PAYMENT REMINDER* ⚠️\n\nDear ${customer.name} Ji,\nYour account at *${storeName}* has an outstanding balance of *${formatINR(dueAmt)}* pending for ${daysOverdue} days.\n\nKindly clear the dues via UPI or visit the counter:\n${upiLink || settings.upi_vpa}\n\nPlease ignore if already paid.`;
    } else {
      message = `🚨 *URGENT: FINAL NOTICE* 🚨\n\nAttention: *${customer.name}*\nYour outstanding credit of *${formatINR(dueAmt)}* at *${storeName}* is critically overdue (${daysOverdue} days).\n\nImmediate settlement is required to maintain your credit facility. Click here to settle via UPI:\n${upiLink || settings.upi_vpa}\n\nContact: ${settings.phone || 'Store'}`;
    }

    return { stage, message, upiLink };
  }

  /**
   * Build Meta WhatsApp Cloud API / Webhook compliant JSON payload
   */
  public buildCloudApiPayload(customerPhone: string, messageBody: string): OutboundWhatsAppPayload {
    const cleanPhone = sanitizeIndianPhone(customerPhone) || customerPhone.replace(/\D/g, '');
    const e164 = cleanPhone.startsWith('91') ? cleanPhone : `91${cleanPhone}`;

    return {
      messaging_product: 'whatsapp',
      to: e164,
      type: 'text',
      text: {
        body: messageBody,
      },
    };
  }
}

export const whatsappCloudService = new WhatsAppCloudService();
