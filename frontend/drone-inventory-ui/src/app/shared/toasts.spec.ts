import { TestBed } from '@angular/core/testing';
import { ToastService } from './toast.service';
import { Toasts } from './toasts';

/** Short success messages after an action (REQ-044). */
describe('Toasts', () => {
  beforeEach(() => vi.useFakeTimers());
  afterEach(() => vi.useRealTimers());

  it('shows a message and hides it after a few seconds', () => {
    const fixture = TestBed.createComponent(Toasts);
    const service = TestBed.inject(ToastService);

    service.show('TELLO-07 has been created.');
    fixture.detectChanges();
    const element = fixture.nativeElement as HTMLElement;
    expect(element.querySelector('[role="status"]')?.textContent).toContain('TELLO-07 has been created.');

    vi.advanceTimersByTime(ToastService.DURATION_MS);
    fixture.detectChanges();
    // First it slides out, then it is gone.
    expect(element.querySelector('.toast')?.classList).toContain('leaving');

    vi.advanceTimersByTime(ToastService.LEAVE_MS);
    fixture.detectChanges();
    expect(element.querySelector('.toast')).toBeNull();
  });

  it('closes a message on click', () => {
    const fixture = TestBed.createComponent(Toasts);
    TestBed.inject(ToastService).show('Saved.');
    fixture.detectChanges();

    ((fixture.nativeElement as HTMLElement).querySelector('.toast-close') as HTMLButtonElement).click();
    vi.advanceTimersByTime(ToastService.LEAVE_MS);
    fixture.detectChanges();

    expect((fixture.nativeElement as HTMLElement).querySelector('.toast')).toBeNull();
  });

  it('keeps at most three messages, the newest last', () => {
    const service = TestBed.inject(ToastService);

    ['1', '2', '3', '4'].forEach((text) => service.show(text));

    expect(service.toasts().map((toast) => toast.text)).toEqual(['2', '3', '4']);
  });
});
