import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { Loan, StudentGroup } from '../api.service';
import { StudentGroupsPage } from './student-groups-page';

/** The student groups as tiles (REQ-054). */
describe('StudentGroupsPage tiles', () => {
  let fixture: ComponentFixture<StudentGroupsPage>;
  let http: HttpTestingController;
  let element: HTMLElement;

  const groups: StudentGroup[] = [
    {
      id: 3,
      name: 'Group 3',
      leaderName: 'Ben Wagner',
      members: [
        { id: 1, name: 'Anna Huber', isLeader: false },
        { id: 2, name: 'Ben Wagner', isLeader: true },
        { id: 3, name: 'Clara Berger', isLeader: false },
        { id: 4, name: 'David Gruber', isLeader: false },
      ],
    },
    { id: 4, name: 'Group 4', leaderName: null, members: [] },
  ];
  const loan: Loan = {
    id: 1,
    droneId: 7,
    droneName: 'TELLO-07',
    studentGroupId: 3,
    studentGroupName: 'Group 3',
    batteries: 0,
    propellers: 0,
    loanDate: '2026-08-10',
    returnDate: null,
    status: 'Active',
    daysActive: 9,
    isDueToday: true,
  };

  beforeEach(async () => {
    localStorage.removeItem('drone-inventory.group-view');
    TestBed.configureTestingModule({
      providers: [provideHttpClient(), provideHttpClientTesting(), provideRouter([])],
    });
    http = TestBed.inject(HttpTestingController);
    fixture = TestBed.createComponent(StudentGroupsPage);
    fixture.detectChanges();
    element = fixture.nativeElement as HTMLElement;
    http.expectOne('/api/student-groups').flush(groups);
    await settle();
  });

  afterEach(() => {
    http.verify();
    localStorage.removeItem('drone-inventory.group-view');
  });

  async function settle(): Promise<void> {
    await fixture.whenStable();
    fixture.detectChanges();
  }

  it('shows a tile per group with leader, members and the drones it has', async () => {
    (element.querySelector('button.view-tiles') as HTMLButtonElement).click();
    await settle();
    http.expectOne('/api/loans?status=Active').flush([loan]);
    await settle();

    const busy = element.querySelector('[data-group-tile="3"]') as HTMLElement;
    expect(busy.classList).toContain('tile-busy');
    expect(busy.textContent).toContain('Group leader: Ben Wagner');
    // The leader comes first, and after three names the rest is counted.
    expect(busy.querySelector('.group-tile-members')?.textContent?.trim()).toBe('Ben Wagner, Anna Huber, Clara Berger +1');
    expect(busy.querySelector('.drone-tile-loan')?.textContent).toContain('TELLO-07 · 9 days');
    expect(busy.querySelector('.drone-tile-loan')?.textContent).toContain('Due today');

    const idle = element.querySelector('[data-group-tile="4"]') as HTMLElement;
    expect(idle.classList).not.toContain('tile-busy');
    expect(idle.querySelector('.drone-tile-loan')).toBeNull();
    expect(localStorage.getItem('drone-inventory.group-view')).toBe('tiles');
  });

  it('edits in the list', async () => {
    (element.querySelector('button.view-tiles') as HTMLButtonElement).click();
    await settle();
    http.expectOne('/api/loans?status=Active').flush([]);
    await settle();

    (element.querySelector('[data-group-tile="4"] button.edit') as HTMLButtonElement).click();
    await settle();

    expect(element.querySelector('.group-tiles')).toBeNull();
    expect((element.querySelector('input[name="editName"]') as HTMLInputElement).value).toBe('Group 4');
  });
});
