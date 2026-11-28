import { Injectable, signal } from '@angular/core';

export interface Toast {
  id: number;
  text: string;
}

/**
 * Short success messages after an action, such as "TELLO-07 loaned to Group 3" (REQ-044). Each one disappears by
 * itself after a few seconds; errors stay on the page as before.
 */
@Injectable({ providedIn: 'root' })
export class ToastService {
  static readonly DURATION_MS = 4000;

  readonly toasts = signal<Toast[]>([]);
  private nextId = 1;

  show(text: string): void {
    const toast = { id: this.nextId++, text };
    // At most three at once; the oldest goes first.
    this.toasts.update((toasts) => [...toasts.slice(-2), toast]);
    setTimeout(() => this.dismiss(toast.id), ToastService.DURATION_MS);
  }

  dismiss(id: number): void {
    this.toasts.update((toasts) => toasts.filter((toast) => toast.id !== id));
  }
}
