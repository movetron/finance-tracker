import { TestBed } from '@angular/core/testing';
import { TransactionFormComponent } from './transaction-form.component';
import { TransactionStore } from '../../core/services/transaction-store.service';

describe('TransactionFormComponent', () => {
  let component: TransactionFormComponent;
  let store: TransactionStore;

  beforeEach(() => {
    localStorage.clear();
    TestBed.configureTestingModule({ imports: [TransactionFormComponent] });
    const fixture = TestBed.createComponent(TransactionFormComponent);
    component = fixture.componentInstance;
    store = TestBed.inject(TransactionStore);
    fixture.detectChanges();
  });

  it('блокирует сохранение расхода, превышающего лимит категории', () => {
    store.setCategoryLimit('food', 100);
    component.form.patchValue({ categoryId: 'food', amount: 150 });

    expect(component.form.errors?.['limitExceeded']).toBeTruthy();

    component.submit();

    expect(store.transactions().length).toBe(0);
  });

  it('разрешает сохранить расход в пределах лимита', () => {
    store.setCategoryLimit('food', 100);
    component.form.patchValue({ categoryId: 'food', amount: 60 });

    expect(component.form.errors?.['limitExceeded']).toBeFalsy();

    component.submit();

    expect(store.transactions().length).toBe(1);
    expect(store.transactions()[0].amount).toBe(60);
  });

  it('учитывает уже потраченное в категории при проверке лимита', () => {
    const month = store.currentMonth();
    store.setCategoryLimit('food', 100);
    store.addTransaction({ type: 'expense', categoryId: 'food', amount: 80, note: '', date: `${month}-01`, tags: [] });

    component.form.patchValue({ categoryId: 'food', amount: 30 });

    expect(component.form.errors?.['limitExceeded']).toEqual(
      jasmine.objectContaining({ spent: 80, limit: 100, over: 10 })
    );
  });

  it('позволяет динамически добавлять и удалять теги', () => {
    component.addTag();
    component.addTag();
    expect(component.tags.length).toBe(2);

    component.tags.at(0).setValue('поездка');
    component.tags.at(1).setValue('срочно');

    component.form.patchValue({ categoryId: 'food', amount: 10 });
    component.submit();

    expect(store.transactions()[0].tags).toEqual(['поездка', 'срочно']);
  });

  it('удаляет тег по индексу', () => {
    component.addTag();
    component.addTag();
    component.removeTag(0);

    expect(component.tags.length).toBe(1);
  });
});
