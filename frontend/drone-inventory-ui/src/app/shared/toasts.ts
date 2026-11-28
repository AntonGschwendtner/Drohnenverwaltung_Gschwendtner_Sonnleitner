import { Component, inject } from '@angular/core';
import { I18nService } from '../i18n.service';
import { ToastService } from './toast.service';

/** Shows the success messages at the bottom right; screen readers announce them politely (REQ-044). */
@Component({
  selector: 'app-toasts',
  template: `
    <div class="toasts" role="status" aria-live="polite">
      @for (toast of service.toasts(); track toast.id) {
        <div class="toast">
          <span class="toast-mark" aria-hidden="true">✓</span>
          <span class="toast-text">{{ toast.text }}</span>
          <button type="button" class="toast-close" (click)="service.dismiss(toast.id)" [attr.aria-label]="i18n.t('toast.close')">×</button>
        </div>
      }
    </div>
  `,
})
export class Toasts {
  protected readonly service = inject(ToastService);
  protected readonly i18n = inject(I18nService);
}
