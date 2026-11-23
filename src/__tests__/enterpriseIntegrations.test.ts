import { describe, it, expect } from 'vitest';
import { einvoiceService } from '../services/einvoiceService';
import { weighingScaleService } from '../services/weighingScaleService';
import { whatsappCloudService } from '../services/whatsappCloudService';
import { Customer } from '../types/database';

describe('Enterprise & B2B Integration Engine Suite', () => {
  describe('Indian GST E-Invoicing & IRN Generation', () => {
    it('computes exact 64-character SHA-256 IRN hash for B2B supply', async () => {
      const sellerGstin = '02AABCK1234F1Z1';
      const finYear = '2026-27';
      const docType = 'INV';
      const docNo = 'INV-1049';

      const irn = await einvoiceService.computeIrn(sellerGstin, finYear, docType, docNo);
      expect(irn).toBeDefined();
      expect(irn.length).toBe(64);
      expect(/^[0-9a-f]{64}$/.test(irn)).toBe(true);

      // Verify idempotency: same parameters generate identical IRN hash
      const irnRepeat = await einvoiceService.computeIrn(sellerGstin, finYear, docType, docNo);
      expect(irnRepeat).toBe(irn);
    });

    it('validates B2B vs B2C buyer GSTIN eligibility', () => {
      const b2bSale: any = {
        order: { id: 'ord-1', net_amount: 65000, client_order_id: 'c-1' },
        items: [],
        customer: { id: 'c-1', name: 'Sharma Orchards Pvt Ltd', village: '02AABCS9876K1Z3' },
      };

      const b2cSale: any = {
        order: { id: 'ord-2', net_amount: 1200, client_order_id: 'c-2' },
        items: [],
        customer: { id: 'c-2', name: 'Ramesh Kumar', village: 'Theog' },
      };

      expect(einvoiceService.isEInvoiceEligible(b2bSale)).toBe(true);
      expect(einvoiceService.isEInvoiceEligible(b2cSale)).toBe(false);
    });
  });

  describe('Electronic Weighing Scale ASCII Stream Parser', () => {
    it('parses standard Essae / CAS continuous stream format (+001.250kg)', () => {
      const raw = 'ST,GS,+001.250kg\r\n';
      const reading = weighingScaleService.parseScaleOutput(raw);

      expect(reading).not.toBeNull();
      expect(reading?.weightKg).toBe(1.25);
      expect(reading?.weightGm).toBe(1250);
      expect(reading?.isStable).toBe(true);
      expect(reading?.unit).toBe('KG');
    });

    it('parses gram precision output and unstable stream signals', () => {
      const raw = 'US,GS,+0250.0gm\r\n';
      const reading = weighingScaleService.parseScaleOutput(raw);

      expect(reading).not.toBeNull();
      expect(reading?.weightKg).toBe(0.25);
      expect(reading?.weightGm).toBe(250);
      expect(reading?.isStable).toBe(false);
      expect(reading?.unit).toBe('GM');
    });

    it('gracefully returns null for noise or corrupt serial frames', () => {
      expect(weighingScaleService.parseScaleOutput('')).toBeNull();
      expect(weighingScaleService.parseScaleOutput('~~~~ERR~~~~')).toBeNull();
    });
  });

  describe('WhatsApp Cloud API & Multi-Stage Khata Dunning', () => {
    const mockCustomer: Customer = {
      id: 'cust-101',
      name: 'Mohan Singh',
      phone: '9816099887',
      village: 'Kotkhai',
      credit_limit: 50000,
      current_balance: 14500,
      is_active: true,
    };

    it('escalates dunning tone based on days overdue', () => {
      expect(whatsappCloudService.getDunningStage(10)).toBe('STAGE_1_GENTLE');
      expect(whatsappCloudService.getDunningStage(30)).toBe('STAGE_2_REMINDER');
      expect(whatsappCloudService.getDunningStage(75)).toBe('STAGE_3_FINAL_NOTICE');
    });

    it('formats stage 1 gentle reminder with polite greeting and balance', () => {
      const { stage, message } = whatsappCloudService.formatDunningMessage(mockCustomer, 12);
      expect(stage).toBe('STAGE_1_GENTLE');
      expect(message).toContain('Namaste Mohan Singh Ji');
      expect(message).toContain('₹14,500');
    });

    it('formats stage 3 final notice with urgent alert and warning', () => {
      const { stage, message } = whatsappCloudService.formatDunningMessage(mockCustomer, 65);
      expect(stage).toBe('STAGE_3_FINAL_NOTICE');
      expect(message).toContain('URGENT: FINAL NOTICE');
      expect(message).toContain('critically overdue');
    });

    it('builds Meta Cloud API compliant JSON payload with E.164 phone', () => {
      const payload = whatsappCloudService.buildCloudApiPayload('9816099887', 'Test Message');
      expect(payload.messaging_product).toBe('whatsapp');
      expect(payload.to).toBe('919816099887');
      expect(payload.type).toBe('text');
      expect(payload.text?.body).toBe('Test Message');
    });
  });
});
