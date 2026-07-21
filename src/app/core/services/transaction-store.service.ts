import { Injectable, computed, effect, inject, signal } from '@angular/core';
import { Category, Transaction } from '../models/transaction.model';
import { StorageService } from './storage.service';
import { DEFAULT_CATEGORIES } from './default-categories';

const TRANSACTIONS_KEY = 'finance-tracker:transactions';
const CATEGORIES_KEY = 'finance-tracker:categories';

function currentMonthKey(date = new Date()): string {
  return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}`;
}

function isSameMonth(isoDate: string, monthKey: string): boolean {
  return isoDate.startsWith(monthKey);
}

/**
 * Единый источник правды для транзакций и категорий.
 *
 * Раньше в React-проектах для этого тянулся Zustand/Redux — здесь та же задача
 * решена нативными Angular Signals: `signal` для состояния, `computed` для
 * производных данных (суммы, остаток по бюджету), `effect` для побочного эффекта
 * персистентности. Разница с React в том, что computed-графы пересчитываются
 * лениво и без явного списка зависимостей — Angular сам их отслеживает.
 */
@Injectable({ providedIn: 'root' })
export class TransactionStore {
  private readonly storage = inject(StorageService);

  private readonly _transactions = signal<Transaction[]>(
    this.storage.get<Transaction[]>(TRANSACTIONS_KEY, [])
  );
  private readonly _categories = signal<Category[]>(
    this.storage.get<Category[]>(CATEGORIES_KEY, DEFAULT_CATEGORIES)
  );

  readonly transactions = this._transactions.asReadonly();
  readonly categories = this._categories.asReadonly();

  readonly currentMonth = signal<string>(currentMonthKey());

  readonly monthTransactions = computed(() => {
    const month = this.currentMonth();
    return this._transactions()
      .filter((t) => isSameMonth(t.date, month))
      .sort((a, b) => (a.date < b.date ? 1 : -1));
  });

  readonly totalIncome = computed(() =>
    this.monthTransactions()
      .filter((t) => t.type === 'income')
      .reduce((sum, t) => sum + t.amount, 0)
  );

  readonly totalExpense = computed(() =>
    this.monthTransactions()
      .filter((t) => t.type === 'expense')
      .reduce((sum, t) => sum + t.amount, 0)
  );

  readonly balance = computed(() => this.totalIncome() - this.totalExpense());

  /** Динамика баланса по дням текущего месяца — данные для линейного графика на дашборде. */
  readonly dailyBalanceTrend = computed(() => {
    const [year, month] = this.currentMonth().split('-').map(Number);
    const daysInMonth = new Date(year, month, 0).getDate();
    const deltaByDay = new Map<number, number>();

    for (const t of this.monthTransactions()) {
      const day = Number(t.date.slice(8, 10));
      const delta = t.type === 'income' ? t.amount : -t.amount;
      deltaByDay.set(day, (deltaByDay.get(day) ?? 0) + delta);
    }

    let running = 0;
    const points: { day: number; balance: number }[] = [];
    for (let day = 1; day <= daysInMonth; day++) {
      running += deltaByDay.get(day) ?? 0;
      points.push({ day, balance: running });
    }
    return points;
  });

  /** Расходы по каждой категории за текущий месяц + процент от лимита. */
  readonly expenseByCategory = computed(() => {
    const month = this.monthTransactions().filter((t) => t.type === 'expense');
    return this._categories()
      .filter((c) => c.type === 'expense')
      .map((category) => {
        const spent = month
          .filter((t) => t.categoryId === category.id)
          .reduce((sum, t) => sum + t.amount, 0);
        const percent = category.monthlyLimit > 0 ? Math.round((spent / category.monthlyLimit) * 100) : 0;
        return { category, spent, percent };
      })
      .sort((a, b) => b.spent - a.spent);
  });

  constructor() {
    // Персистентность как побочный эффект: реагируем на любое изменение сигналов
    // и синхронно пишем в localStorage. Это ровно то место, где в React пришлось
    // бы вручную звать useEffect с массивом зависимостей — тут Angular сам понимает,
    // какие сигналы читаются внутри эффекта.
    effect(() => this.storage.set(TRANSACTIONS_KEY, this._transactions()));
    effect(() => this.storage.set(CATEGORIES_KEY, this._categories()));
  }

  addTransaction(input: Omit<Transaction, 'id'>): void {
    const transaction: Transaction = { ...input, id: crypto.randomUUID() };
    this._transactions.update((list) => [...list, transaction]);
  }

  deleteTransaction(id: string): void {
    this._transactions.update((list) => list.filter((t) => t.id !== id));
  }

  setCategoryLimit(categoryId: string, monthlyLimit: number): void {
    this._categories.update((list) =>
      list.map((c) => (c.id === categoryId ? { ...c, monthlyLimit } : c))
    );
  }

  /** Сколько уже потрачено по категории за месяц конкретной транзакции — используется валидатором лимита в форме. */
  spentInCategoryForMonth(categoryId: string, monthKey: string): number {
    return this._transactions()
      .filter((t) => t.categoryId === categoryId && t.type === 'expense' && isSameMonth(t.date, monthKey))
      .reduce((sum, t) => sum + t.amount, 0);
  }

  goToPreviousMonth(): void {
    const [y, m] = this.currentMonth().split('-').map(Number);
    const d = new Date(y, m - 2, 1);
    this.currentMonth.set(currentMonthKey(d));
  }

  goToNextMonth(): void {
    const [y, m] = this.currentMonth().split('-').map(Number);
    const d = new Date(y, m, 1);
    this.currentMonth.set(currentMonthKey(d));
  }
}
