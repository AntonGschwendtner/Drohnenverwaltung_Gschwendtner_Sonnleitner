import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { Drone, Reservation } from '../api.service';
import { ReservationsPage } from './reservations-page';

/** The week overview of the reservations (REQ-053). */
describe('Reservation week', () => {
  let http: HttpTestingController;

  const drones: Drone[] = [
    { id: 7, name: 'TELLO-07', status: 'Available', description: '' },
    { id: 9, name: 'TELLO-09', status: 'Defective', description: '', defectNote: 'Motor' },
  ];
  const reservation: Reservation = {
    id: 5,
    droneId: 7,
    droneName: 'TELLO-07',
    studentGroupId: 3,
    studentGroupName: 'Group 3',
    date: '2026-08-21',
    isToday: false,
    droneIsLoaned: false,
  };

  beforeEach(() => {
    // Wednesday, 19 August 2026: the week runs from Monday the 17th to Sunday the 23rd.
    vi.useFakeTimers({ toFake: ['Date'] });
    vi.setSystemTime(new Date(2026, 7, 19, 10, 0));
    TestBed.configureTestingModule({
      providers: [provideHttpClient(), provideHttpClientTesting(), provideRouter([])],
    });
    http = TestBed.inject(HttpTestingController);
  });

  afterEach(() => {
    http.verify();
    vi.useRealTimers();
  });

  async function openPage(): Promise<{ fixture: ComponentFixture<ReservationsPage>; element: HTMLElement }> {
    const fixture = TestBed.createComponent(ReservationsPage);
    fixture.detectChanges();
    http.expectOne('/api/drones').flush(drones);
    http.expectOne('/api/student-groups').flush([{ id: 3, name: 'Group 3', members: [], leaderName: null }]);
    http.expectOne('/api/reservations').flush([reservation]);
    await fixture.whenStable();
    fixture.detectChanges();
    return { fixture, element: fixture.nativeElement as HTMLElement };
  }

  function cells(element: HTMLElement, droneId: number): string[] {
    return Array.from(element.querySelectorAll(`[data-week-drone="${droneId}"] td`)).map((cell) => cell.textContent?.trim() ?? '');
  }

  it('shows the reservations of the week and free days from today on', async () => {
    const { element } = await openPage();

    const days = Array.from(element.querySelectorAll('.week-grid thead .week-date')).map((day) => day.textContent?.trim());
    expect(days).toEqual(['17.08.', '18.08.', '19.08.', '20.08.', '21.08.', '22.08.', '23.08.']);
    // Past days are not offered, the reservation shows its group, a defective drone offers nothing.
    expect(cells(element, 7)).toEqual(['', '', '+', '+', 'Group 3', '+', '+']);
    expect(cells(element, 9)).toEqual(['', '', '', '', '', '', '']);
  });

  it('a free day fills drone and date of the form', async () => {
    const { fixture, element } = await openPage();

    (element.querySelectorAll<HTMLButtonElement>('[data-week-drone="7"] button.week-free')[1]).click();
    fixture.detectChanges();

    expect((element.querySelector('select[name="droneId"]') as HTMLSelectElement).selectedOptions[0].textContent?.trim()).toBe('TELLO-07');
    expect((element.querySelector('input[name="date"]') as HTMLInputElement).value).toBe('2026-08-20');
    expect(document.activeElement?.getAttribute('name')).toBe('studentGroupId');
  });

  it('moves to the next week and back', async () => {
    const { fixture, element } = await openPage();

    (element.querySelector('button.week-next') as HTMLButtonElement).click();
    fixture.detectChanges();
    expect(element.querySelector('.week-grid thead .week-date')?.textContent?.trim()).toBe('24.08.');

    (element.querySelector('button.week-now') as HTMLButtonElement).click();
    fixture.detectChanges();
    expect(element.querySelector('.week-grid thead .week-date')?.textContent?.trim()).toBe('17.08.');
  });
});
