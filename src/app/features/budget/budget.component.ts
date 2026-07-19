import { Component, inject } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { TransactionStore } from '../../core/services/transaction-store.service';
import { LedgerAmountPipe } from '../../shared/pipes/ledger-amount.pipe';

@Component({
  selector: 'app-budget',
  standalone: true,
  imports: [FormsModule, LedgerAmountPipe],
  templateUrl: './budget.component.html',
  styleUrl: './budget.component.scss',
})
export class BudgetComponent {
  private readonly store = inject(TransactionStore);

  readonly rows = this.store.expenseByCategory;

  updateLimit(categoryId: string, value: string): void {
    const limit = Number(value);
    if (!Number.isNaN(limit) && limit >= 0) {
      this.store.setCategoryLimit(categoryId, limit);
    }
  }
}
