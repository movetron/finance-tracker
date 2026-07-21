import { Component, computed, inject } from '@angular/core';
import { ChartData, ChartOptions } from 'chart.js';
import { TransactionStore } from '../../core/services/transaction-store.service';
import { LedgerAmountPipe } from '../../shared/pipes/ledger-amount.pipe';
import { ChartComponent } from '../../shared/components/chart.component';

const MONTH_NAMES = [
  'январь', 'февраль', 'март', 'апрель', 'май', 'июнь',
  'июль', 'август', 'сентябрь', 'октябрь', 'ноябрь', 'декабрь',
];

const CATEGORY_PALETTE = ['#cf9d4f', '#6fbf8b', '#d97757', '#7fa8c9', '#b389d1', '#e0c168', '#8f9e8f'];

const CHART_TEXT_COLOR = '#9fae9f';
const CHART_GRID_COLOR = 'rgba(236, 228, 211, 0.08)';

@Component({
  selector: 'app-dashboard',
  standalone: true,
  imports: [LedgerAmountPipe, ChartComponent],
  templateUrl: './dashboard.component.html',
  styleUrl: './dashboard.component.scss',
})
export class DashboardComponent {
  readonly store = inject(TransactionStore);

  get monthLabel(): string {
    const [year, month] = this.store.currentMonth().split('-').map(Number);
    return `${MONTH_NAMES[month - 1]} ${year}`;
  }

  readonly hasExpenses = computed(() =>
    this.store.expenseByCategory().some((row) => row.spent > 0)
  );

  /** Данные для донат-диаграммы распределения расходов по категориям. */
  readonly categoryChartData = computed<ChartData<'doughnut'>>(() => {
    const rows = this.store.expenseByCategory().filter((row) => row.spent > 0);
    return {
      labels: rows.map((row) => `${row.category.icon} ${row.category.name}`),
      datasets: [
        {
          data: rows.map((row) => row.spent),
          backgroundColor: rows.map((_, i) => CATEGORY_PALETTE[i % CATEGORY_PALETTE.length]),
          borderColor: '#14291f',
          borderWidth: 2,
        },
      ],
    };
  });

  readonly categoryChartOptions: ChartOptions<'doughnut'> = {
    responsive: true,
    maintainAspectRatio: false,
    plugins: {
      legend: {
        position: 'right',
        labels: { color: CHART_TEXT_COLOR, boxWidth: 12, padding: 12 },
      },
    },
  };

  /** Данные для линейного графика динамики баланса по дням месяца. */
  readonly balanceChartData = computed<ChartData<'line'>>(() => {
    const points = this.store.dailyBalanceTrend();
    return {
      labels: points.map((p) => String(p.day)),
      datasets: [
        {
          label: 'Баланс',
          data: points.map((p) => p.balance),
          borderColor: '#cf9d4f',
          backgroundColor: 'rgba(207, 157, 79, 0.15)',
          fill: true,
          tension: 0.3,
          pointRadius: 0,
        },
      ],
    };
  });

  readonly balanceChartOptions: ChartOptions<'line'> = {
    responsive: true,
    maintainAspectRatio: false,
    plugins: { legend: { display: false } },
    scales: {
      x: { ticks: { color: CHART_TEXT_COLOR }, grid: { color: CHART_GRID_COLOR } },
      y: { ticks: { color: CHART_TEXT_COLOR }, grid: { color: CHART_GRID_COLOR } },
    },
  };

  previousMonth(): void {
    this.store.goToPreviousMonth();
  }

  nextMonth(): void {
    this.store.goToNextMonth();
  }
}
