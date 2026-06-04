export type BottleType = 'spice' | 'sauce';

export interface Spice {
  id: string;
  name: string;
  type: BottleType;
  barcode: string | null;
  datePurchased: number;
  dateUpdated: number;
  amountPercent: number;
  lastRefillDate: number | null;
  depletionHistory: number[];
}

export type SpiceInput = Omit<Spice, 'id' | 'depletionHistory'> & {
  depletionHistory?: number[];
};

export type NewSpiceInput = Omit<SpiceInput, 'datePurchased' | 'dateUpdated'>;

export function createSpice(input: NewSpiceInput): Spice {
  const now = Date.now();
  return {
    ...input,
    id: generateUUID(),
    datePurchased: now,
    dateUpdated: now,
    depletionHistory: [],
  };
}

function generateUUID(): string {
  return 'xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx'.replace(/[xy]/g, (c) => {
    const r = (Math.random() * 16) | 0;
    const v = c === 'x' ? r : (r & 0x3) | 0x8;
    return v.toString(16);
  });
}
