/**
 * Inbound Webhook Receiver & Chatbot Order Pipeline
 * 
 * Simulates and processes incoming webhook messages from WhatsApp Business API
 * or Telegram Bot Webhooks. Parses orchard orders, finds matching customers by phone,
 * and stages incoming orders into a held cart / pending queue ready for cashier fulfillment.
 */

import { Customer, Product } from '../types/database';
import { parseSpokenOrder, ParsedSpeechOrder } from './speechParser';

export interface InboundChatMessage {
  id: string;
  source: 'WHATSAPP' | 'TELEGRAM';
  senderPhone: string;
  senderName: string;
  messageType: 'TEXT' | 'VOICE_NOTE';
  rawText?: string;
  audioDurationSeconds?: number;
  receivedAt: string;
  status: 'PENDING' | 'ACCEPTED' | 'REJECTED';
  parsedOrder?: ParsedSpeechOrder;
}

const STORAGE_KEY_INBOUND_ORDERS = 'kanwar_inbound_chat_orders_v1';

export const inboundOrderService = {
  getOrders(): InboundChatMessage[] {
    const raw = localStorage.getItem(STORAGE_KEY_INBOUND_ORDERS);
    if (!raw) return [];
    try {
      return JSON.parse(raw);
    } catch {
      return [];
    }
  },

  saveOrders(orders: InboundChatMessage[]): void {
    localStorage.setItem(STORAGE_KEY_INBOUND_ORDERS, JSON.stringify(orders));
  },

  /**
   * Ingest an inbound message from WhatsApp or Telegram webhook
   */
  processInboundMessage(
    payload: {
      source: 'WHATSAPP' | 'TELEGRAM';
      senderPhone: string;
      senderName: string;
      text: string;
    },
    customers: Customer[],
    products: Product[]
  ): InboundChatMessage {
    // 1. Check if sender exists in customer database
    let matchedCustomer = customers.find(
      (c) => c.phone.replace(/\D/g, '').endsWith(payload.senderPhone.replace(/\D/g, '').slice(-10))
    ) || null;

    // 2. Parse text with natural language / phonetic parser
    const parsed = parseSpokenOrder(payload.text, customers, products);
    if (!parsed.detectedCustomer && matchedCustomer) {
      parsed.detectedCustomer = matchedCustomer;
    }

    const newOrder: InboundChatMessage = {
      id: `inbound-${Date.now()}-${Math.random().toString(16).slice(2, 6)}`,
      source: payload.source,
      senderPhone: payload.senderPhone,
      senderName: matchedCustomer ? matchedCustomer.name : payload.senderName,
      messageType: 'TEXT',
      rawText: payload.text,
      receivedAt: new Date().toISOString(),
      status: 'PENDING',
      parsedOrder: parsed,
    };

    const orders = this.getOrders();
    orders.unshift(newOrder);
    this.saveOrders(orders);
    return newOrder;
  },

  updateOrderStatus(orderId: string, status: 'ACCEPTED' | 'REJECTED'): void {
    const orders = this.getOrders();
    const order = orders.find((o) => o.id === orderId);
    if (order) {
      order.status = status;
      this.saveOrders(orders);
    }
  },

  clearOrder(orderId: string): void {
    const orders = this.getOrders().filter((o) => o.id !== orderId);
    this.saveOrders(orders);
  },
};
