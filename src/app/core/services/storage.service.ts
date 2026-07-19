import { Injectable } from '@angular/core';

/**
 * Тонкая обёртка над localStorage.
 * Вынесена в отдельный сервис, чтобы TransactionStore не знал деталей персистентности
 * и чтобы при желании можно было безболезненно заменить localStorage на HTTP-бэкенд.
 */
@Injectable({ providedIn: 'root' })
export class StorageService {
  get<T>(key: string, fallback: T): T {
    try {
      const raw = localStorage.getItem(key);
      return raw ? (JSON.parse(raw) as T) : fallback;
    } catch {
      return fallback;
    }
  }

  set<T>(key: string, value: T): void {
    try {
      localStorage.setItem(key, JSON.stringify(value));
    } catch {
      // Хранилище недоступно (приватный режим, квота исчерпана) — приложение продолжает
      // работать в рамках текущей сессии, просто без сохранения между визитами.
    }
  }
}
