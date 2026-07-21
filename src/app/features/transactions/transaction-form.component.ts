import { Component, computed, inject } from '@angular/core';
import { toSignal } from '@angular/core/rxjs-interop';
import {
  AbstractControl,
  FormBuilder,
  ReactiveFormsModule,
  ValidationErrors,
  ValidatorFn,
  Validators,
} from '@angular/forms';
import { TransactionStore } from '../../core/services/transaction-store.service';
import { TransactionType } from '../../core/models/transaction.model';

function todayIso(): string {
  return new Date().toISOString().slice(0, 10);
}

/**
 * Кросс-валидатор уровня группы: запрещает сохранить расход, если он превышает
 * месячный лимит категории с учётом уже потраченного в том же месяце.
 * Пересчитывается автоматически при изменении любого поля группы (categoryId, amount, date, type).
 */
function budgetLimitValidator(store: TransactionStore): ValidatorFn {
  return (group: AbstractControl): ValidationErrors | null => {
    const type = group.get('type')?.value as TransactionType;
    const categoryId = group.get('categoryId')?.value as string;
    const amount = Number(group.get('amount')?.value);
    const date = group.get('date')?.value as string;

    if (type !== 'expense' || !categoryId || !amount || amount <= 0 || !date) {
      return null;
    }

    const category = store.categories().find((c) => c.id === categoryId);
    if (!category || category.monthlyLimit <= 0) return null;

    const monthKey = date.slice(0, 7);
    const alreadySpent = store.spentInCategoryForMonth(categoryId, monthKey);
    const projected = alreadySpent + amount;

    if (projected > category.monthlyLimit) {
      return {
        limitExceeded: {
          limit: category.monthlyLimit,
          spent: alreadySpent,
          over: projected - category.monthlyLimit,
        },
      };
    }
    return null;
  };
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

  readonly form = this.fb.nonNullable.group(
    {
      type: 'expense' as TransactionType,
      categoryId: ['', Validators.required],
      amount: [null as number | null, [Validators.required, Validators.min(1)]],
      note: [''],
      date: [todayIso(), Validators.required],
      tags: this.fb.array<string>([]),
    },
    { validators: [budgetLimitValidator(this.store)] }
  );

  // Тип транзакции читаем как сигнал прямо из контрола формы — единый источник
  // правды вместо дублирующего сигнала, который приходилось бы вручную синхронизировать.
  readonly type = toSignal(this.form.controls.type.valueChanges, {
    initialValue: this.form.controls.type.value,
  });

  readonly availableCategories = computed(() =>
    this.categories().filter((c) => c.type === this.type())
  );

  submitted = false;

  get tags() {
    return this.form.controls.tags;
  }

  setType(type: TransactionType): void {
    this.form.patchValue({ categoryId: '' });
    this.form.controls.type.setValue(type);
  }

  addTag(): void {
    this.tags.push(this.fb.nonNullable.control('', Validators.required));
  }

  removeTag(index: number): void {
    this.tags.removeAt(index);
  }

  submit(): void {
    this.submitted = true;
    if (this.form.invalid) {
      this.form.markAllAsTouched();
      return;
    }

    const value = this.form.getRawValue();
    this.store.addTransaction({
      type: value.type,
      categoryId: value.categoryId,
      amount: Number(value.amount),
      note: value.note.trim(),
      date: value.date,
      tags: value.tags.map((t) => (t ?? '').trim()).filter(Boolean),
    });

    this.form.reset({
      type: value.type,
      categoryId: '',
      amount: null,
      note: '',
      date: todayIso(),
    });
    this.tags.clear();
    this.submitted = false;
  }
}
