import { Component, inject } from '@angular/core';
import { toObservable, toSignal } from '@angular/core/rxjs-interop';
import { FormBuilder, ReactiveFormsModule } from '@angular/forms';
import { combineLatest, debounceTime, distinctUntilChanged, map, startWith } from 'rxjs';
import { TransactionStore } from '../../core/services/transaction-store.service';
import { LedgerAmountPipe } from '../../shared/pipes/ledger-amount.pipe';
import { TransactionFormComponent } from './transaction-form.component';
import { Transaction, TransactionType } from '../../core/models/transaction.model';

type FilterType = 'all' | TransactionType;

interface FiltersValue {
  search: string;
  type: FilterType;
  categoryId: string;
  dateFrom: string;
  dateTo: string;
  amountMin: number | null;
  amountMax: number | null;
}

const EMPTY_FILTERS: FiltersValue = {
  search: '',
  type: 'all',
  categoryId: '',
  dateFrom: '',
  dateTo: '',
  amountMin: null,
  amountMax: null,
};

function matchesFilters(t: Transaction, f: FiltersValue): boolean {
  if (f.type !== 'all' && t.type !== f.type) return false;
  if (f.categoryId && t.categoryId !== f.categoryId) return false;
  if (f.dateFrom && t.date < f.dateFrom) return false;
  if (f.dateTo && t.date > f.dateTo) return false;
  if (f.amountMin != null && t.amount < f.amountMin) return false;
  if (f.amountMax != null && t.amount > f.amountMax) return false;

  const query = f.search.trim().toLowerCase();
  if (query) {
    const inNote = t.note.toLowerCase().includes(query);
    const inTags = t.tags.some((tag) => tag.toLowerCase().includes(query));
    if (!inNote && !inTags) return false;
  }
  return true;
}

@Component({
  selector: 'app-transaction-list',
  standalone: true,
  imports: [ReactiveFormsModule, LedgerAmountPipe, TransactionFormComponent],
  templateUrl: './transaction-list.component.html',
  styleUrl: './transaction-list.component.scss',
})
export class TransactionListComponent {
  private readonly store = inject(TransactionStore);
  private readonly fb = inject(FormBuilder);

  readonly categories = this.store.categories;

  readonly filtersForm = this.fb.nonNullable.group({
    search: EMPTY_FILTERS.search,
    type: EMPTY_FILTERS.type as FilterType,
    categoryId: EMPTY_FILTERS.categoryId,
    dateFrom: EMPTY_FILTERS.dateFrom,
    dateTo: EMPTY_FILTERS.dateTo,
    amountMin: EMPTY_FILTERS.amountMin,
    amountMax: EMPTY_FILTERS.amountMax,
  });

  // RxJS-конвейер: изменения формы фильтров (debounce + пропуск повторов) комбинируются
  // с потоком операций месяца (сигнал стора, обёрнутый в Observable через toObservable),
  // результат снова превращается в сигнал через toSignal — единая точка входа для шаблона.
  private readonly filters$ = this.filtersForm.valueChanges.pipe(
    startWith(this.filtersForm.getRawValue()),
    debounceTime(200),
    distinctUntilChanged((a, b) => JSON.stringify(a) === JSON.stringify(b)),
    map((v) => v as FiltersValue)
  );

  private readonly monthTransactions$ = toObservable(this.store.monthTransactions);

  readonly filtered = toSignal(
    combineLatest([this.filters$, this.monthTransactions$]).pipe(
      map(([filters, txs]) => txs.filter((t) => matchesFilters(t, filters)))
    ),
    { initialValue: [] as Transaction[] }
  );

  readonly activeType = toSignal(this.filtersForm.controls.type.valueChanges, {
    initialValue: this.filtersForm.controls.type.value,
  });

  setType(type: FilterType): void {
    this.filtersForm.controls.type.setValue(type);
  }

  categoryOf(id: string) {
    return this.categories().find((c) => c.id === id);
  }

  remove(id: string): void {
    this.store.deleteTransaction(id);
  }

  resetFilters(): void {
    this.filtersForm.reset(EMPTY_FILTERS);
  }
}
