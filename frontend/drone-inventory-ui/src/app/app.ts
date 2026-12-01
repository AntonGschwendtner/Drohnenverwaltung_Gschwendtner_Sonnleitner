import { DOCUMENT } from '@angular/common';
import { afterNextRender, Component, DestroyRef, ElementRef, inject, signal } from '@angular/core';
import { RouterLink, RouterLinkActive, RouterOutlet } from '@angular/router';
import { I18nService } from './i18n.service';
import { SettingsDialog } from './settings/settings-dialog';
import { ThemeService } from './theme.service';
import { Toasts } from './shared/toasts';

@Component({
  imports: [RouterLink, RouterLinkActive, RouterOutlet, SettingsDialog, Toasts],
  selector: 'app-root',
  styleUrl: './app.css',
  templateUrl: './app.html',
})
export class App {
  protected readonly theme = inject(ThemeService);
  protected readonly i18n = inject(I18nService);

  /** The settings pop-up (REQ-037); it is no route, so the address stays. */
  protected readonly settingsOpen = signal(false);
  private settingsTrigger: HTMLElement | null = null;

  protected openSettings(event: Event): void {
    this.settingsTrigger = event.currentTarget instanceof HTMLElement ? event.currentTarget : null;
    this.settingsOpen.set(true);
  }

  protected closeSettings(): void {
    this.settingsOpen.set(false);
    this.settingsTrigger?.focus();
    this.settingsTrigger = null;
  }

  /** A tower clock in the header. It is decoration only, the backend sets every date. */
  protected readonly time = signal(App.formatTime(new Date()));

  constructor() {
    const destroyRef = inject(DestroyRef);
    const timer = setInterval(() => this.time.set(App.formatTime(new Date())), 1000);
    destroyRef.onDestroy(() => clearInterval(timer));
    this.followPointer(inject(DOCUMENT), destroyRef);
    this.trackTowerHeight(inject(DOCUMENT), inject(ElementRef<HTMLElement>), destroyRef);
  }

  /**
   * The column titles of a list stay right below the header while the list scrolls (REQ-058). The header changes its
   * height with the width of the window, so its exact height, fractions included, is given to the CSS as
   * --tower-height. While a list runs under the header its titles are marked "is-stuck" and become a dark band that
   * continues the header.
   */
  private trackTowerHeight(document: Document, host: ElementRef<HTMLElement>, destroyRef: DestroyRef): void {
    afterNextRender(() => {
      const tower = host.nativeElement.querySelector<HTMLElement>('header.tower');
      const view = document.defaultView;
      if (!tower || !view) {
        return;
      }

      const markStuck = () => {
        const towerBottom = tower.getBoundingClientRect().bottom;
        for (const head of host.nativeElement.querySelectorAll<HTMLElement>('main table:not(.week-grid) thead')) {
          const table = head.parentElement?.getBoundingClientRect();
          head.classList.toggle('is-stuck', !!table && table.top < towerBottom - 1 && table.bottom > towerBottom);
        }
      };
      const update = () => {
        document.documentElement.style.setProperty('--tower-height', `${tower.getBoundingClientRect().height}px`);
        markStuck();
      };

      update();
      view.addEventListener('scroll', markStuck, { passive: true });
      destroyRef.onDestroy(() => view.removeEventListener('scroll', markStuck));
      if (typeof ResizeObserver !== 'undefined') {
        const observer = new ResizeObserver(update);
        observer.observe(tower);
        destroyRef.onDestroy(() => observer.disconnect());
      }
    });
  }

  /**
   * Lets the dot grid light up around the mouse pointer, like a radar lamp over the board.
   * Only CSS variables change, so nothing on the page moves.
   */
  private followPointer(document: Document, destroyRef: DestroyRef): void {
    const view = document.defaultView;
    if (!view) {
      return;
    }

    const root = document.documentElement;
    let frame = 0;
    const move = (event: PointerEvent) => {
      if (event.pointerType !== 'mouse' || frame) {
        return;
      }
      frame = view.requestAnimationFrame(() => {
        frame = 0;
        root.style.setProperty('--mx', `${event.clientX}px`);
        root.style.setProperty('--my', `${event.clientY}px`);
      });
    };

    view.addEventListener('pointermove', move, { passive: true });
    destroyRef.onDestroy(() => {
      view.removeEventListener('pointermove', move);
      view.cancelAnimationFrame(frame);
    });
  }

  private static formatTime(date: Date): string {
    return date.toLocaleTimeString('de-AT', { hour: '2-digit', minute: '2-digit', second: '2-digit' });
  }
}
