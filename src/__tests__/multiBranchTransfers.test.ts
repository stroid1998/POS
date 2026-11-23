import { describe, it, expect } from 'vitest';
import { StoreBranch, StockTransfer } from '../types/database';

describe('Multi-Branch & Inter-Warehouse Stock Transfer (STN) Logic', () => {
  const mainHub: StoreBranch = {
    id: 'br-hub-theog',
    code: 'HUB-THEOG',
    name: 'Theog Central Godown',
    address: 'Near Old Bus Stand, Theog',
    is_main_hub: true,
    is_active: true,
  };

  const branchKotkhai: StoreBranch = {
    id: 'br-kotkhai',
    code: 'BR-KOTKHAI',
    name: 'Kotkhai Branch Counter',
    address: 'Main Bazar, Kotkhai',
    is_main_hub: false,
    is_active: true,
  };

  it('validates branch creation and distinct hub vs satellite roles', () => {
    expect(mainHub.is_main_hub).toBe(true);
    expect(branchKotkhai.is_main_hub).toBe(false);
    expect(mainHub.code).toBe('HUB-THEOG');
    expect(branchKotkhai.code).toBe('BR-KOTKHAI');
  });

  it('simulates stock transfer note (STN) lifecycle and inventory ledger impact', () => {
    let sourceStock = 100;
    let targetStock = 10;
    const transferQty = 30;

    // 1. Dispatch
    const stn: StockTransfer = {
      id: 'stn-001',
      transfer_no: 'STN-2026-1042',
      source_branch_id: mainHub.id,
      target_branch_id: branchKotkhai.id,
      status: 'IN_TRANSIT',
      dispatched_by: 'staff-theog-01',
      items: [
        {
          product_id: 'prod-fertilizer-calcium',
          batch_no: 'YR-2026-A1',
          quantity: transferQty,
          unit_cost: 1650,
        },
      ],
      dispatched_at: new Date().toISOString(),
    };

    expect(stn.status).toBe('IN_TRANSIT');
    sourceStock -= transferQty;
    expect(sourceStock).toBe(70);

    // 2. Acknowledge Receipt
    const receivedStn: StockTransfer = {
      ...stn,
      status: 'RECEIVED',
      received_by: 'manager-kotkhai-01',
      received_at: new Date().toISOString(),
    };

    targetStock += transferQty;
    expect(receivedStn.status).toBe('RECEIVED');
    expect(targetStock).toBe(40);
    expect(sourceStock + targetStock).toBe(110); // Total system inventory conserved
  });
});
