import { TestBed } from '@angular/core/testing';
import { TransactionStore } from './transaction-store.service';

describe('TransactionStore', () => {
  let store: TransactionStore;

  beforeEach(() => {
    localStorage.clear();
    TestBed.configureTestingModule({});
    store = TestBed.inject(TransactionStore);
  });

  it('добавляет транзакции и пересчитывает баланс месяца', () => {
    const month = store.currentMonth();
    store.addTransaction({ type: 'income', categoryId: 'salary', amount: 1000, note: '', date: `${month}-05`, tags: [] });
    store.addTransaction({ type: 'expense', categoryId: 'food', amount: 300, note: '', date: `${month}-06`, tags: [] });

    expect(store.totalIncome()).toBe(1000);
    expect(store.totalExpense()).toBe(300);
    expect(store.balance()).toBe(700);
  });

  it('считает уже потраченное по категории за месяц', () => {
    const month = store.currentMonth();
    store.addTransaction({ type: 'expense', categoryId: 'food', amount: 200, note: '', date: `${month}-01`, tags: [] });
    store.addTransaction({ type: 'expense', categoryId: 'food', amount: 150, note: '', date: `${month}-02`, tags: [] });

    expect(store.spentInCategoryForMonth('food', month)).toBe(350);
  });

  it('считает процент трат от лимита категории', () => {
    const month = store.currentMonth();
    store.setCategoryLimit('transport', 1000);
    store.addTransaction({ type: 'expense', categoryId: 'transport', amount: 500, note: '', date: `${month}-10`, tags: [] });

    const row = store.expenseByCategory().find((r) => r.category.id === 'transport');
    expect(row?.spent).toBe(500);
    expect(row?.percent).toBe(50);
  });

  it('строит кумулятивную динамику баланса по дням месяца', () => {
    const month = store.currentMonth();
    store.addTransaction({ type: 'income', categoryId: 'salary', amount: 100, note: '', date: `${month}-01`, tags: [] });
    store.addTransaction({ type: 'expense', categoryId: 'food', amount: 40, note: '', date: `${month}-03`, tags: [] });

    const points = store.dailyBalanceTrend();
    expect(points[0].balance).toBe(100);
    expect(points[1].balance).toBe(100);
    expect(points[2].balance).toBe(60);
  });

  it('удаляет транзакцию', () => {
    const month = store.currentMonth();
    store.addTransaction({ type: 'income', categoryId: 'salary', amount: 100, note: '', date: `${month}-01`, tags: [] });
    const [tx] = store.transactions();

    store.deleteTransaction(tx.id);

    expect(store.transactions().length).toBe(0);
  });
});
