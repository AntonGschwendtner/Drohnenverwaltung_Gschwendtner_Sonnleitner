import { DOCUMENT } from '@angular/common';
import { inject, Injectable, signal } from '@angular/core';

export type ListView = 'list' | 'tiles';

export const VIEW_STORAGE_KEY = 'drone-inventory-view';

/**
 * List or tiles, chosen once in the settings for every page with tiles (REQ-056), and remembered in this browser.
 */
@Injectable({ providedIn: 'root' })
export class ViewService {
  private readonly document = inject(DOCUMENT);

  readonly view = signal<ListView>(this.readInitialView());

  /** Sets the view chosen in the settings and remembers it. */
  use(next: ListView): void {
    this.view.set(next);

    try {
      this.document.defaultView?.localStorage.setItem(VIEW_STORAGE_KEY, next);
    } catch {
      // Without storage the choice only lasts until the page is reloaded.
    }
  }

  private readInitialView(): ListView {
    try {
      return this.document.defaultView?.localStorage.getItem(VIEW_STORAGE_KEY) === 'tiles' ? 'tiles' : 'list';
    } catch {
      return 'list';
    }
  }
}
