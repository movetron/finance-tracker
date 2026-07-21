import { Pipe, PipeTransform } from '@angular/core';

@Pipe({ name: 'ledgerAmount', standalone: true })
export class LedgerAmountPipe implements PipeTransform {
  transform(value: number, withSign: 'income' | 'expense' | null = null): string {
    const formatted = new Intl.NumberFormat('ru-RU', {
      minimumFractionDigits: 0,
      maximumFractionDigits: 0,
    }).format(Math.abs(value));

    if (withSign === 'income') return `+${formatted} ₽`;
    if (withSign === 'expense') return `−${formatted} ₽`;
    return `${value < 0 ? '−' : ''}${formatted} ₽`;
  }
}
