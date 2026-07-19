import { Component, inject } from '@angular/core';
import { TransactionStore } from '../../core/services/transaction-store.service';
import { LedgerAmountPipe } from '../../shared/pipes/ledger-amount.pipe';

const MONTH_NAMES = [
  'январь', 'февраль', 'март', 'апрель', 'май', 'июнь',
  'июль', 'август', 'сентябрь', 'октябрь', 'ноябрь', 'декабрь',
];

@Component({
  selector: 'app-dashboard',
  standalone: true,
  imports: [LedgerAmountPipe],
  templateUrl: './dashboard.component.html',
  styleUrl: './dashboard.component.scss',
})
export class DashboardComponent {
  readonly store = inject(TransactionStore);

  get monthLabel(): string {
    const [year, month] = this.store.currentMonth().split('-').map(Number);
    return `${MONTH_NAMES[month - 1]} ${year}`;
  }

  previousMonth(): void {
    this.store.goToPreviousMonth();
  }

  nextMonth(): void {
    this.store.goToNextMonth();
  }
}
