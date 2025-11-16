
export type ReceiptItem = {
  id: string;
  name: string;
  price: number;
  quantity: number;
};

export type Receipt = {
  id: string;
  businessName: string;
  customerName?: string;
  items: ReceiptItem[];
  tax?: number; // percent, e.g. 7.5
  discount?: number; // absolute
  date: string; // ISO
  receiptNumber: string;
  total: number;
};
