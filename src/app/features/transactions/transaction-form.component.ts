import { Component, computed, inject, signal } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { TransactionStore } from '../../core/services/transaction-store.service';
import { TransactionType } from '../../core/models/transaction.model';

function todayIso(): string {
  return new Date().toISOString().slice(0, 10);
}

@Component({
  selector: 'app-transaction-form',
  standalone: true,
  imports: [ReactiveFormsModule],
  templateUrl: './transaction-form.component.html',
  styleUrl: './transaction-form.component.scss',
})
export class TransactionFormComponent {
  private readonly fb = inject(FormBuilder);
  private readonly store = inject(TransactionStore);

  readonly categories = this.store.categories;

  // Реактивный сигнал типа транзакции — форма и список категорий синхронизированы
  // через один и тот же источник правды, без ручной подписки.
  readonly type = signal<TransactionType>('expense');

  readonly availableCategories = computed(() =>
    this.categories().filter((c) => c.type === this.type())
  );

  readonly form = this.fb.nonNullable.group({
    categoryId: ['', Validators.required],
    amount: [null as number | null, [Validators.required, Validators.min(1)]],
    note: [''],
    date: [todayIso(), Validators.required],
  });

  submitted = false;

  setType(type: TransactionType): void {
    this.type.set(type);
    this.form.patchValue({ categoryId: '' });
  }

  submit(): void {
    this.submitted = true;
    if (this.form.invalid) return;

    const value = this.form.getRawValue();
    this.store.addTransaction({
      type: this.type(),
      categoryId: value.categoryId,
      amount: Number(value.amount),
      note: value.note.trim(),
      date: value.date,
    });

    this.form.reset({
      categoryId: '',
      amount: null,
      note: '',
      date: todayIso(),
    });
    this.submitted = false;
  }
}
