import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { Drone, Loan } from '../api.service';
import { VIEW_STORAGE_KEY, ViewService } from '../view.service';
import { DronesPage } from './drones-page';

/** The drones as tiles, as chosen in the settings (REQ-052, REQ-056). */
describe('DronesPage tiles', () => {
  let fixture: ComponentFixture<DronesPage>;
  let http: HttpTestingController;
  let element: HTMLElement;

  const drones: Drone[] = [
    { id: 7, name: 'TELLO-07', status: 'Loaned', description: 'SSID: TELLO-9FA21B' },
    { id: 8, name: 'TELLO-08', status: 'Available', description: '' },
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
    isOverdue: true,
    daysOverdue: 2,
  };

  beforeEach(async () => {
    localStorage.removeItem(VIEW_STORAGE_KEY);
    TestBed.configureTestingModule({
      providers: [provideHttpClient(), provideHttpClientTesting(), provideRouter([])],
    });
    http = TestBed.inject(HttpTestingController);
    fixture = TestBed.createComponent(DronesPage);
    fixture.detectChanges();
    element = fixture.nativeElement as HTMLElement;
    http.expectOne('/api/drones').flush(drones);
    await settle();
  });

  afterEach(() => {
    http.verify();
    localStorage.removeItem(VIEW_STORAGE_KEY);
  });

  async function settle(): Promise<void> {
    await fixture.whenStable();
    fixture.detectChanges();
  }

  /** What "Apply" in the settings does with the view "Tiles". */
  async function showTiles(): Promise<void> {
    TestBed.inject(ViewService).use('tiles');
    await settle();
    http.expectOne('/api/loans?status=Active').flush([loan]);
    await settle();
  }

  it('starts as a list, loads no loans for it and offers no switch', () => {
    expect(element.querySelector('table')).not.toBeNull();
    expect(element.querySelector('.drone-tiles')).toBeNull();
    expect(element.querySelector('.view-toggle, button.view-tiles')).toBeNull();
    http.expectNone('/api/loans?status=Active');
  });

  it('shows a tile per drone with who has it and how late it is', async () => {
    await showTiles();

    const tiles = Array.from(element.querySelectorAll<HTMLElement>('.drone-tile'));
    expect(tiles.map((tile) => tile.querySelector('.drone-tile-name')?.textContent?.trim())).toEqual(['TELLO-07', 'TELLO-08']);
    expect(tiles[0].classList).toContain('tile-overdue');
    expect(tiles[0].querySelector('.drone-tile-loan')?.textContent).toContain('Group 3 · 9 days');
    expect(tiles[0].querySelector('.drone-tile-loan')?.textContent).toContain('Overdue for 2 days');
    expect(tiles[1].querySelector('button.report')).not.toBeNull();
    expect(element.querySelector('.view-toggle, button.view-tiles')).toBeNull();
  });

  it('shows the trash as tiles too, with restore and delete for good', async () => {
    await showTiles();

    (element.querySelector('#drone-trash button.trash-toggle') as HTMLButtonElement).click();
    await settle();
    http.expectOne('/api/drones/trash').flush([{ id: 5, name: 'TELLO-05', deletedAt: '2026-08-20', loanCount: 2 }]);
    await settle();

    const tile = element.querySelector('.trash-tiles [data-trashed-drone="5"]') as HTMLElement;
    expect(element.querySelector('#drone-trash-content table')).toBeNull();
    expect(tile.querySelector('.drone-tile-name')?.textContent?.trim()).toBe('TELLO-05');
    expect(tile.textContent).toContain('20.08.2026');
    expect(tile.querySelector('button.restore')).not.toBeNull();
    expect(tile.querySelector('button.delete-permanently')).not.toBeNull();
    expect(element.querySelector('button.empty-trash')).not.toBeNull();
  });

  it('Edit from a tile', async () => {
    await showTiles();

    (element.querySelector('[data-drone-tile="8"] button.edit') as HTMLButtonElement).click();
    await settle();

    expect(element.querySelector('.drone-tiles')).toBeNull();
    expect((element.querySelector('input[name="editName"]') as HTMLInputElement).value).toBe('TELLO-08');
    expect(TestBed.inject(ViewService).view()).toBe('tiles');

    // After the edit the page follows the setting again.
    const cancel = Array.from(element.querySelectorAll<HTMLButtonElement>('button.quiet')).find(
      (button) => button.textContent?.trim() === 'Cancel',
    )!;
    cancel.click();
    await settle();
    http.match('/api/loans?status=Active').forEach((request) => request.flush([loan]));
    await settle();
    expect(element.querySelector('[data-drone-tile="8"]')).not.toBeNull();
  });
});
