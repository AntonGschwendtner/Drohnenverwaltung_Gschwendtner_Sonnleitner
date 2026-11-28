import { Component, inject, model } from '@angular/core';
import { I18nService } from '../i18n.service';

export type ListView = 'list' | 'tiles';

/** Read and remember the chosen view of a page in this browser; without storage the choice lasts for the visit. */
export function readView(document: Document, key: string): ListView {
  try {
    return document.defaultView?.localStorage.getItem(key) === 'tiles' ? 'tiles' : 'list';
  } catch {
    return 'list';
  }
}

export function storeView(document: Document, key: string, view: ListView): void {
  try {
    document.defaultView?.localStorage.setItem(key, view);
  } catch {
    // Without storage the choice simply lasts until the page is left.
  }
}

/** The switch between list and tiles as two line icons; the words stay as tooltip and for screen readers (REQ-052). */
@Component({
  selector: 'app-view-toggle',
  template: `
    <div class="segmented view-toggle" role="group" [attr.aria-label]="i18n.t('drones.viewLabel')">
      <button type="button" class="view-list" [attr.aria-pressed]="view() === 'list'" (click)="view.set('list')" [attr.aria-label]="i18n.t('drones.viewList')" [title]="i18n.t('drones.viewList')">
        <svg class="view-icon" viewBox="0 0 20 20" aria-hidden="true">
          <rect x="2" y="3" width="3" height="3" />
          <rect x="2" y="8.5" width="3" height="3" />
          <rect x="2" y="14" width="3" height="3" />
          <line x1="7.5" y1="4.5" x2="18" y2="4.5" />
          <line x1="7.5" y1="10" x2="18" y2="10" />
          <line x1="7.5" y1="15.5" x2="18" y2="15.5" />
        </svg>
      </button>
      <button type="button" class="view-tiles" [attr.aria-pressed]="view() === 'tiles'" (click)="view.set('tiles')" [attr.aria-label]="i18n.t('drones.viewTiles')" [title]="i18n.t('drones.viewTiles')">
        <svg class="view-icon" viewBox="0 0 20 20" aria-hidden="true">
          <rect x="2" y="2" width="6.5" height="6.5" />
          <rect x="11.5" y="2" width="6.5" height="6.5" />
          <rect x="2" y="11.5" width="6.5" height="6.5" />
          <rect x="11.5" y="11.5" width="6.5" height="6.5" />
        </svg>
      </button>
    </div>
  `,
})
export class ViewToggle {
  protected readonly i18n = inject(I18nService);

  readonly view = model.required<ListView>();
}
