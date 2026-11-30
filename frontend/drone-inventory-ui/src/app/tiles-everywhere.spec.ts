import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { Loan, Reservation } from './api.service';
import { HistoryPage } from './history/history-page';
import { LoansPage } from './loans/loans-page';
import { ReservationsPage } from './reservations/reservations-page';
import { VIEW_STORAGE_KEY, ViewService } from './view.service';

/** Loans, history and reservations as tiles when "Tiles" is chosen in the settings (REQ-057). */
describe('Tiles on the loan, history and reservation pages', () => {
  let http: HttpTestingController;

  const loan: Loan = {
    id: 1,
    droneId: 7,
    droneName: 'TELLO-07',
    studentGroupId: 3,
    studentGroupName: 'Group 3',
    batteries: 4,
    propellers: 8,
    loanDate: '2026-08-10',
    returnDate: null,
    status: 'Active',
  };

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [provideHttpClient(), provideHttpClientTesting(), provideRouter([])],
    });
    http = TestBed.inject(HttpTestingController);
    TestBed.inject(ViewService).use('tiles');
  });

  afterEach(() => {
    http.verify();
    localStorage.removeItem(VIEW_STORAGE_KEY);
  });

  async function settle(fixture: ComponentFixture<unknown>): Promise<void> {
    await fixture.whenStable();
    fixture.detectChanges();
  }

  it('Overdue loan as a tile', async () => {
    const fixture = TestBed.createComponent(LoansPage);
    fixture.detectChanges();
    http.expectOne('/api/drones').flush([]);
    http.expectOne('/api/student-groups').flush([]);
    http.expectOne('/api/loans?status=Active').flush([{ ...loan, daysActive: 9, dueDate: '2026-08-17', isOverdue: true, daysOverdue: 2 }]);
    await settle(fixture);
    const element = fixture.nativeElement as HTMLElement;

    const tile = element.querySelector('[data-loan-tile="1"]') as HTMLElement;
    expect(element.querySelector('section[aria-labelledby="active-loans"] table')).toBeNull();
    expect(tile.classList).toContain('tile-overdue');
    expect(tile.querySelector('.drone-tile-name')?.textContent?.trim()).toBe('TELLO-07');
    expect(tile.querySelector('.drone-tile-loan')?.textContent).toContain('Group 3');
    expect(tile.querySelector('.drone-tile-loan')?.textContent).toContain('9 days');
    expect(tile.textContent).toContain('Overdue for 2 days');

    (tile.querySelector('.drone-tile-actions button') as HTMLButtonElement).click();
    await settle(fixture);
    expect(document.body.textContent).toContain('Return TELLO-07?');
  });

  describe('history', () => {
    let fixture: ComponentFixture<HistoryPage>;
    let element: HTMLElement;

    beforeEach(async () => {
      fixture = TestBed.createComponent(HistoryPage);
      fixture.detectChanges();
      element = fixture.nativeElement as HTMLElement;
      http.expectOne('/api/loans?status=Returned').flush([
        { ...loan, status: 'Returned', returnDate: '2026-08-12', missingBatteries: 1 },
        { ...loan, id: 2, droneId: 8, droneName: 'TELLO-08', status: 'Returned', returnDate: '2026-08-14' },
      ]);
      await settle(fixture);
    });

    function tileNames(): string[] {
      return Array.from(element.querySelectorAll('.history-tiles .drone-tile-name')).map((name) => name.textContent?.trim() ?? '');
    }

    it('Returned loan as a tile', () => {
      const tile = element.querySelector('[data-history-tile="1"]') as HTMLElement;
      expect(tile.textContent).toContain('TELLO-07');
      expect(tile.textContent).toContain('Group 3');
      expect(tile.textContent).toContain('1 missing');
      // The table stays for printing only.
      expect(element.querySelector('table')?.classList).toContain('print-table');
    });

    it('Search the tiles', async () => {
      const input = element.querySelector('input[type="search"]') as HTMLInputElement;
      input.value = '08';
      input.dispatchEvent(new Event('input'));
      await settle(fixture);

      expect(tileNames()).toEqual(['TELLO-08']);
    });
  });

  it('Reservation of today as a tile', async () => {
    const reservation: Reservation = {
      id: 5,
      droneId: 7,
      droneName: 'TELLO-07',
      studentGroupId: 3,
      studentGroupName: 'Group 3',
      date: '2026-08-19',
      isToday: true,
      droneIsLoaned: true,
    };
    const fixture = TestBed.createComponent(ReservationsPage);
    fixture.detectChanges();
    http.expectOne('/api/drones').flush([{ id: 7, name: 'TELLO-07', status: 'Loaned', description: '' }]);
    http.expectOne('/api/student-groups').flush([]);
    http.expectOne('/api/reservations').flush([reservation]);
    await settle(fixture);
    const element = fixture.nativeElement as HTMLElement;

    const tile = element.querySelector('.reservation-tiles [data-reservation="5"]') as HTMLElement;
    expect(tile.classList).toContain('tile-due');
    expect(tile.querySelector('.drone-tile-bay')?.textContent?.trim()).toBe('Wed 19.08.2026');
    expect(tile.textContent).toContain('Today');
    expect(tile.textContent).toContain('TELLO-07');
    expect(tile.textContent).toContain('Group 3');
    expect(tile.textContent).toContain('loaned right now');
    expect(tile.querySelector('button.cancel-reservation')).not.toBeNull();
    // The week overview stays a grid of days.
    expect(element.querySelector('table.week-grid')).not.toBeNull();
  });
});
