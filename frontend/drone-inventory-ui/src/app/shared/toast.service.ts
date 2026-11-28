import { Injectable, signal } from '@angular/core';

export interface Toast {
  id: number;
  text: string;
  /** True while the message slides out; it is removed when its exit animation is over. */
  leaving: boolean;
}

/**
 * Short success messages after an action, such as "TELLO-07 loaned to Group 3" (REQ-044). Each one stays a moment,
 * then slides out softly; errors stay on the page as before.
 */
@Injectable({ providedIn: 'root' })
export class ToastService {
  static readonly DURATION_MS = 2500;
  /** Matches the exit animation in styles.css. */
  static readonly LEAVE_MS = 350;

  readonly toasts = signal<Toast[]>([]);
  private nextId = 1;

  show(text: string): void {
    const toast: Toast = { id: this.nextId++, text, leaving: false };
    // At most three at once; the oldest goes first.
    this.toasts.update((toasts) => [...toasts.slice(-2), toast]);
    setTimeout(() => this.dismiss(toast.id), ToastService.DURATION_MS);
  }

  /** Starts the exit animation, then removes the message. */
  dismiss(id: number): void {
    const toast = this.toasts().find((candidate) => candidate.id === id);
    if (!toast || toast.leaving) {
      return;
    }

    this.toasts.update((toasts) => toasts.map((candidate) => (candidate.id === id ? { ...candidate, leaving: true } : candidate)));
    setTimeout(() => this.toasts.update((toasts) => toasts.filter((candidate) => candidate.id !== id)), ToastService.LEAVE_MS);
  }
}
