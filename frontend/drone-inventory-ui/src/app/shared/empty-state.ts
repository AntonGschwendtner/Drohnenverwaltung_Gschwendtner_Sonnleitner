import { Component, input } from '@angular/core';

/**
 * An empty list. Small: a quiet radar scope with nothing on it. Large ("drone"): a line drawing of a drone hovering
 * over an empty field, for a list that has never had anything in it, with room for a first step such as
 * "Add the first drone" (REQ-047).
 */
@Component({
  selector: 'app-empty-state',
  template: `
    <div class="empty" [class.empty-large]="art() === 'drone'">
      @if (art() === 'drone') {
        <svg class="empty-drone" viewBox="0 0 160 110" aria-hidden="true">
          <ellipse class="empty-drone-shadow" cx="80" cy="100" rx="34" ry="5" />
          <g class="empty-drone-body">
            <line x1="80" y1="46" x2="36" y2="26" />
            <line x1="80" y1="46" x2="124" y2="26" />
            <line x1="80" y1="46" x2="36" y2="66" />
            <line x1="80" y1="46" x2="124" y2="66" />
            <ellipse class="empty-rotor" cx="36" cy="26" rx="18" ry="4" />
            <ellipse class="empty-rotor" cx="124" cy="26" rx="18" ry="4" />
            <ellipse class="empty-rotor" cx="36" cy="66" rx="18" ry="4" />
            <ellipse class="empty-rotor" cx="124" cy="66" rx="18" ry="4" />
            <rect class="empty-drone-core" x="66" y="38" width="28" height="16" rx="3" />
            <circle class="empty-drone-eye" cx="80" cy="46" r="3" />
          </g>
        </svg>
      } @else {
        <svg class="empty-scope" viewBox="0 0 48 48" aria-hidden="true">
          <circle cx="24" cy="24" r="21" />
          <circle cx="24" cy="24" r="13" />
          <circle cx="24" cy="24" r="5" />
          <line class="empty-beam" x1="24" y1="24" x2="24" y2="3" />
        </svg>
      }
      <p class="empty-text"><span><ng-content /></span></p>
      <ng-content select="[emptyAction]" />
    </div>
  `,
})
export class EmptyState {
  /** "drone" for a list that is still completely empty, "scope" for everything else. */
  readonly art = input<'scope' | 'drone'>('scope');
}
