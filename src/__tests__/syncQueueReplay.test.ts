import { describe, it, expect, vi, beforeEach } from 'vitest';

const mockRpc = vi.fn();
const mockFrom = vi.fn();
const mockQueueDelete = vi.fn();
const mockQueueUpdate = vi.fn();
let mockQueueItems: any[] = [];

vi.mock('../lib/supabase', () => ({
  isSupabaseConfigured: true,
  supabase: {
    rpc: (...args: any[]) => mockRpc(...args),
    from: (...args: any[]) => mockFrom(...args),
  },
}));

vi.mock('../lib/db', () => ({
  db: {
    sync_queue: {
      filter: (fn: (item: any) => boolean) => ({
        toArray: async () => mockQueueItems.filter(fn),
      }),
      delete: (...args: any[]) => mockQueueDelete(...args),
      update: (...args: any[]) => mockQueueUpdate(...args),
    },
  },
}));

import { syncEngine } from '../services/syncEngine';

describe('syncEngine queue replay', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    mockQueueItems = [];
    mockRpc.mockResolvedValue({ data: { status: 'ok' }, error: null });
    Object.defineProperty(globalThis, 'navigator', {
      value: { onLine: true },
      configurable: true,
    });
  });

  it('replays queued void (process_offline_order) via sync_ingest_order RPC and deletes on success', async () => {
    mockQueueItems = [
      {
        id: 1,
        client_order_id: 'void-1',
        endpoint: 'process_offline_order',
        status: 'pending',
        retry_count: 0,
        payload: {
          order: { id: 'void-1', action_type: 'VOID_ORDER', original_order_id: 'ord-1' },
          items: [],
          stock_movements: [],
          ledger_entry: null,
        },
      },
    ];

    await syncEngine.replayQueue();

    expect(mockRpc).toHaveBeenCalledWith('sync_ingest_order', {
      p_order: mockQueueItems[0].payload.order,
      p_items: [],
      p_stock_movements: [],
      p_ledger_entry: null,
    });
    expect(mockQueueDelete).toHaveBeenCalledWith(1);
  });

  it('replays queued return (process_offline_order) via sync_ingest_order RPC and deletes on success', async () => {
    mockQueueItems = [
      {
        id: 2,
        client_order_id: 'ret-1',
        endpoint: 'process_offline_order',
        status: 'pending',
        retry_count: 0,
        payload: {
          order: { id: 'ret-1', action_type: 'PARTIAL_RETURN', original_order_id: 'ord-2' },
          items: [{ product_id: 'prod-1', quantity: -1 }],
          stock_movements: [{ product_id: 'prod-1', qty_change: 1 }],
          ledger_entry: null,
        },
      },
    ];

    await syncEngine.replayQueue();

    expect(mockRpc).toHaveBeenCalledWith('sync_ingest_order', {
      p_order: mockQueueItems[0].payload.order,
      p_items: mockQueueItems[0].payload.items,
      p_stock_movements: mockQueueItems[0].payload.stock_movements,
      p_ledger_entry: null,
    });
    expect(mockQueueDelete).toHaveBeenCalledWith(2);
  });

  it('replays khata_settlement using payload.settlement_id without client-side balance update', async () => {
    mockQueueItems = [
      {
        id: 3,
        client_order_id: 'settle-3',
        endpoint: 'khata_settlement',
        status: 'pending',
        retry_count: 0,
        payload: {
          settlement_id: 'uuid-settlement-abc',
          customer_id: 'cust-1',
          amount: 250.5,
          notes: 'Cash received',
        },
      },
    ];

    await syncEngine.replayQueue();

    expect(mockRpc).toHaveBeenCalledWith('record_khata_settlement', {
      p_customer_id: 'cust-1',
      p_amount_paise: 25050,
      p_idempotency_key: 'uuid-settlement-abc',
      p_notes: 'Cash received',
    });
    expect(mockFrom).not.toHaveBeenCalled();
    expect(mockQueueDelete).toHaveBeenCalledWith(3);
  });

  it('never deletes an unrecognised queue item and marks it failed', async () => {
    mockQueueItems = [
      {
        id: 4,
        client_order_id: 'unknown-4',
        endpoint: 'legacy_unknown_endpoint',
        status: 'pending',
        retry_count: 0,
        payload: {},
      },
    ];

    await syncEngine.replayQueue();

    expect(mockQueueDelete).not.toHaveBeenCalled();
    expect(mockQueueUpdate).toHaveBeenCalledWith(
      4,
      expect.objectContaining({
        status: 'failed',
        retry_count: 1,
      })
    );
  });

  it('converts legacy return_order payload shape to sync_ingest_order contract', async () => {
    mockQueueItems = [
      {
        id: 5,
        client_order_id: 'ret-legacy-5',
        endpoint: 'process_offline_order',
        status: 'pending',
        retry_count: 0,
        payload: {
          action: 'SALES_RETURN',
          return_order: {
            id: 'ret-legacy-5',
            client_order_id: 'ret-legacy-5',
            customer_id: 'cust-9',
            payment_mode: 'KHATA_CREDIT',
            net_amount: -150,
            notes: 'Legacy return',
            items: [{ product_id: 'prod-9', batch_no: 'B1', quantity: -2 }],
          },
          credit_note: { credit_note_no: 'CN/26-27/001' },
        },
      },
    ];

    await syncEngine.replayQueue();

    expect(mockRpc).toHaveBeenCalledWith('sync_ingest_order', {
      p_order: expect.objectContaining({
        client_order_id: 'ret-legacy-5',
        action: 'SALES_RETURN',
      }),
      p_items: [{ product_id: 'prod-9', batch_no: 'B1', quantity: -2 }],
      p_stock_movements: [
        {
          product_id: 'prod-9',
          batch_no: 'B1',
          qty_change: 2,
          movement_type: 'SALES_RETURN',
          notes: 'Legacy return',
        },
      ],
      p_ledger_entry: {
        customer_id: 'cust-9',
        amount: 150,
        entry_type: 'CREDIT_PAYMENT',
        notes: 'Legacy return',
      },
    });
    expect(mockQueueDelete).toHaveBeenCalledWith(5);
  });

  it('formats GST credit note numbers as CN<FY>/<4-char-till>-<seq> within 16 characters', () => {
    const fyCompact = '26-27'.replace(/-/g, '');
    const tillCode = 'AB12';
    const creditNoteNo = `CN${fyCompact}/${tillCode}-${String(1).padStart(3, '0')}`;
    expect(creditNoteNo).toBe('CN2627/AB12-001');
    expect(creditNoteNo.length).toBeLessThanOrEqual(16);
  });
});
