// hooks/useReceipts.ts
import { create } from 'zustand';
import { Receipt } from '@/db/schema';
import { getAllReceipts, createReceipt, updateReceipt, deleteReceipt } from '@/db/db';

interface ReceiptState {
  receipts: Receipt[];
  loading: boolean;
  error: string | null;
  initialized: boolean;

  fetchReceipts: (search?: string) => Promise<void>;
  addReceipt: (receipt: Omit<Receipt, 'id' | 'createdAt'>) => Promise<void>;
  editReceipt: (receipt: Receipt) => Promise<void>;
  removeReceipt: (id: number) => Promise<void>;
  clearError: () => void;
}

export const useReceipts = create<ReceiptState>((set, get) => ({
  receipts: [],
  loading: false,
  error: null,
  initialized: false,

  clearError: () => set({ error: null }),

  fetchReceipts: async (search = '') => {
    set({ loading: true, error: null });
    try {
      const receipts = await getAllReceipts(search);
      set({ receipts, loading: false, initialized: true });
    } catch (err) {
      const msg = err instanceof Error ? err.message : 'Failed to load';
      set({ error: msg, loading: false });
    }
  },

  addReceipt: async (receipt) => {
    try {
      await createReceipt(receipt);
      await get().fetchReceipts();
    } catch (err) {
      const msg = err instanceof Error ? err.message : 'Save failed';
      set({ error: msg });
    }
  },

  editReceipt: async (receipt) => {
    try {
      await updateReceipt(receipt);
      await get().fetchReceipts();
    } catch (err) {
      const msg = err instanceof Error ? err.message : 'Update failed';
      set({ error: msg });
    }
  },

  removeReceipt: async (id) => {
    try {
      await deleteReceipt(id);
      await get().fetchReceipts();
    } catch (err) {
      const msg = err instanceof Error ? err.message : 'Delete failed';
      set({ error: msg });
    }
  },
}));