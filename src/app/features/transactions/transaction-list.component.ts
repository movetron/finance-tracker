import { Component, computed, inject, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { TransactionStore } from '../../core/services/transaction-store.service';
import { LedgerAmountPipe } from '../../shared/pipes/ledger-amount.pipe';
import { TransactionFormComponent } from './transaction-form.component';

type FilterType = 'all' | 'income' | 'expense';

@Component({
  selector: 'app-transaction-list',
  standalone: true,
  imports: [FormsModule, LedgerAmountPipe, TransactionFormComponent],
  templateUrl: './transaction-list.component.html',
  styleUrl: './transaction-list.component.scss',
})
export class TransactionListComponent {
  private readonly store = inject(TransactionStore);

  readonly categories = this.store.categories;
  readonly filterType = signal<FilterType>('all');
  readonly search = signal('');

  // combineLatest в RxJS здесь не нужен: несколько сигналов (filterType, search,
  // monthTransactions) комбинируются напрямую в одном computed — Angular сам
  // подписывается на всё, что было прочитано внутри.
  readonly filtered = computed(() => {
    const type = this.filterType();
    const query = this.search().trim().toLowerCase();

    return this.store.monthTransactions().filter((t) => {
      const matchesType = type === 'all' || t.type === type;
      const matchesQuery = !query || t.note.toLowerCase().includes(query);
      return matchesType && matchesQuery;
    });
  });

  categoryOf(id: string) {
    return this.categories().find((c) => c.id === id);
  }

  remove(id: string): void {
    this.store.deleteTransaction(id);
  }
}
