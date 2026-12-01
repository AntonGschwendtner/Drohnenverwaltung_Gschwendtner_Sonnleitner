import { provideHttpClient } from '@angular/common/http';
import { provideHttpClientTesting } from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';
import { provideRouter, Router } from '@angular/router';
import { vi } from 'vitest';
import { App } from './app';
import { routes } from './app.routes';

describe('App', () => {
  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [App],
      providers: [provideRouter(routes), provideHttpClient(), provideHttpClientTesting()],
    }).compileComponents();
  });

  it('shows a link to every view', async () => {
    const fixture = TestBed.createComponent(App);
    await fixture.whenStable();

    const links = Array.from<HTMLAnchorElement>(fixture.nativeElement.querySelectorAll('nav a'));

    expect(links.map((link) => link.getAttribute('href'))).toEqual([
      '/today',
      '/drones',
      '/student-groups',
      '/loans',
      '/history',
      '/reservations',
      '/statistics',
    ]);
  });

  it('gives the CSS the height of the header, so the column titles stay below it (REQ-058)', async () => {
    document.documentElement.style.removeProperty('--tower-height');
    const fixture = TestBed.createComponent(App);
    await fixture.whenStable();

    expect(document.documentElement.style.getPropertyValue('--tower-height')).toMatch(/^\d+(\.\d+)?px$/);
  });

  it('turns the titles of a list running under the header into a band (REQ-058)', async () => {
    const fixture = TestBed.createComponent(App);
    await fixture.whenStable();
    const element = fixture.nativeElement as HTMLElement;
    const table = document.createElement('table');
    table.innerHTML = '<thead><tr><th>Drone</th></tr></thead><tbody><tr><td>TELLO-07</td></tr></tbody>';
    element.querySelector('main')!.appendChild(table);
    const rect = (top: number, bottom: number) => ({ top, bottom, height: bottom - top }) as DOMRect;
    vi.spyOn(element.querySelector('header.tower')!, 'getBoundingClientRect').mockReturnValue(rect(0, 62));
    const tableRect = vi.spyOn(table, 'getBoundingClientRect');

    tableRect.mockReturnValue(rect(-300, 600));
    window.dispatchEvent(new Event('scroll'));
    expect(table.tHead!.classList).toContain('is-stuck');

    tableRect.mockReturnValue(rect(200, 900));
    window.dispatchEvent(new Event('scroll'));
    expect(table.tHead!.classList).not.toContain('is-stuck');
  });

  it('opens the page Today by default (scenario "Open the app")', async () => {
    TestBed.createComponent(App);

    await TestBed.inject(Router).navigateByUrl('/');

    expect(TestBed.inject(Router).url).toBe('/today');
  });

  it('marks the open view in the navigation', async () => {
    const fixture = TestBed.createComponent(App);

    await TestBed.inject(Router).navigateByUrl('/loans');
    await fixture.whenStable();

    const active = fixture.nativeElement.querySelector('nav a.active') as HTMLAnchorElement;
    expect(active.textContent).toContain('Loans');
  });

  it('sends unknown addresses to the page Today', async () => {
    TestBed.createComponent(App);

    await TestBed.inject(Router).navigateByUrl('/does-not-exist');

    expect(TestBed.inject(Router).url).toBe('/today');
  });
});
