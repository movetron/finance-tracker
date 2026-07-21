export type TransactionType = 'income' | 'expense';

export interface Category {
  id: string;
  name: string;
  icon: string;
  type: TransactionType;
  /** Monthly budget limit in currency units. Only relevant for expense categories. 0 = no limit set. */
  monthlyLimit: number;
}

export interface Transaction {
  id: string;
  categoryId: string;
  type: TransactionType;
  amount: number;
  note: string;
  date: string; // ISO date string (yyyy-MM-dd)
  tags: string[];
}
