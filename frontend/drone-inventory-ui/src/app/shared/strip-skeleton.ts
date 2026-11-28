import { Component, inject, input } from '@angular/core';
import { I18nService } from '../i18n.service';

/**
 * While a list is loading: a radar sweeps like the one in the logo (REQ-048), and placeholder strips keep the
 * page from jumping when the data arrives.
 */
@Component({
  selector: 'app-strip-skeleton',
  template: `
    <div class="skeleton" role="status" [attr.aria-label]="i18n.t('state.loading')">
      <div class="radar-loading" aria-hidden="true">
        <svg class="radar" viewBox="0 0 64 64">
          <defs>
            <linearGradient id="radar-sweep-fade" x1="0" y1="0" x2="1" y2="0">
              <stop offset="0" stop-color="currentColor" stop-opacity="0" />
              <stop offset="1" stop-color="currentColor" stop-opacity="0.45" />
            </linearGradient>
          </defs>
          <circle class="radar-ring" cx="32" cy="32" r="29" />
          <circle class="radar-ring" cx="32" cy="32" r="19" />
          <circle class="radar-ring" cx="32" cy="32" r="9" />
          <line class="radar-ring" x1="3" y1="32" x2="61" y2="32" />
          <line class="radar-ring" x1="32" y1="3" x2="32" y2="61" />
          <g class="radar-sweep">
            <path d="M32 32 L32 3 A29 29 0 0 1 56.6 16.6 Z" fill="url(#radar-sweep-fade)" />
            <line x1="32" y1="32" x2="56.6" y2="16.6" />
          </g>
          <circle class="radar-blip" cx="44" cy="22" r="2.2" />
          <circle class="radar-blip radar-blip-late" cx="22" cy="42" r="2" />
        </svg>
        <span class="radar-label">{{ i18n.t('state.loading') }}</span>
      </div>
      @for (row of rowList(); track $index) {
        <div class="skeleton-strip"><span></span><span></span><span></span></div>
      }
    </div>
  `,
})
export class StripSkeleton {
  protected readonly i18n = inject(I18nService);

  readonly rows = input(3);

  protected rowList(): number[] {
    return Array.from({ length: this.rows() }, (_, index) => index);
  }
}
