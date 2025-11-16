
export interface ReceiptItem {
  name: string;
  qty: number;
  price: number;
}

export interface Receipt {
  id?: number;
  vendor: string;
  amount: number;
  date: string; // ISO string
  items: ReceiptItem[];
  note?: string;
  createdAt: string;
}