import { Category } from '../models/transaction.model';

export const DEFAULT_CATEGORIES: Category[] = [
  { id: 'food', name: 'Еда', icon: '🍎', type: 'expense', monthlyLimit: 25000 },
  { id: 'transport', name: 'Транспорт', icon: '🚌', type: 'expense', monthlyLimit: 6000 },
  { id: 'subscriptions', name: 'Подписки', icon: '📺', type: 'expense', monthlyLimit: 2000 },
  { id: 'entertainment', name: 'Развлечения', icon: '🎮', type: 'expense', monthlyLimit: 8000 },
  { id: 'health', name: 'Здоровье', icon: '💊', type: 'expense', monthlyLimit: 4000 },
  { id: 'other-expense', name: 'Прочее', icon: '📦', type: 'expense', monthlyLimit: 0 },
  { id: 'salary', name: 'Зарплата', icon: '💼', type: 'income', monthlyLimit: 0 },
  { id: 'freelance', name: 'Подработка', icon: '💻', type: 'income', monthlyLimit: 0 },
  { id: 'other-income', name: 'Прочий доход', icon: '🎁', type: 'income', monthlyLimit: 0 },
];
