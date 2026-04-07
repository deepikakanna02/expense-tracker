export interface User {
  id: number;
  email: string;
  password: string;
  created_at?: string;
}

export interface Category {
  id: number;
  name: string;
  user_id: number;
  created_at?: string;
}

export interface Transaction {
  id: number;
  amount: number;
  type: 'income' | 'expense';
  description?: string;
  date: string;
  category_id?: number;
  user_id: number;
  created_at?: string;
  category_name?: string;
}