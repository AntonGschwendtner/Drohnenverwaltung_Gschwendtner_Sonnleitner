import { DatePipe, DOCUMENT } from '@angular/common';
import { afterNextRender, Component, computed, effect, inject, Injector, OnInit, signal, untracked, viewChild } from '@angular/core';
import { FormBuilder, ReactiveFormsModule } from '@angular/forms';
import { RouterLink } from '@angular/router';
import { Observable } from 'rxjs';
import { ApiService, Drone, DroneStatus, Loan, readErrorMessage, StudentGroup } from '../api.service';
import { I18nService } from '../i18n.service';
import { ToastService } from '../shared/toast.service';
import { ConfirmDialog } from '../shared/confirm-dialog';
import { EmptyState } from '../shared/empty-state';
import { PageHead } from '../shared/page-head';
import { SortHeader } from '../shared/sort-header';
import { statusKey } from '../shared/status';
import { SortState, sortItems, SortValue } from '../shared/sort';
import { matchesSearch, SearchField } from '../shared/search-field';
import { StripSkeleton } from '../shared/strip-skeleton';
import { DroneTrashSection } from './drone-trash-section';

/** Where the drone page remembers list or tiles (REQ-052). */
const DRONE_VIEW_KEY = 'drone-inventory.drone-view';

@Component({
  selector: 'app-drones-page',
  imports: [ConfirmDialog, DatePipe, DroneTrashSection, EmptyState, PageHead, ReactiveFormsModule, RouterLink, SearchField, SortHeader, StripSkeleton],
  template: `
    <app-page-head
      bay="01"
      [kicker]="i18n.t('drones.kicker')"
      [title]="i18n.t('nav.drones')"
      [lede]="i18n.t('drones.lede')"
    />

    @if (!loading() && !loadErrorMessage()) {
      <section class="overview" [attr.aria-label]="i18n.t('overview.label')">
        <dl>
          <div class="overview-tile">
            <dt>{{ i18n.t('overview.total') }}</dt>
            <dd>{{ overview().total }}</dd>
          </div>
          <div class="overview-tile overview-available">
            <dt>{{ i18n.t('status.available') }}</dt>
            <dd>{{ overview().available }}</dd>
          </div>
          <div class="overview-tile overview-loaned">
            <dt>{{ i18n.t('status.loaned') }}</dt>
            <dd>{{ overview().loaned }}</dd>
          </div>
          <div class="overview-tile overview-defective">
            <dt>{{ i18n.t('status.defective') }}</dt>
            <dd>{{ overview().defective }}</dd>
          </div>
        </dl>
      </section>
    }

    <section class="panel" aria-labelledby="new-drone">
      <h2 id="new-drone">{{ i18n.t('drones.new') }}</h2>

      @if (saveErrorMessage(); as message) {
        <p class="error" role="alert">{{ message }}</p>
      }

      <form [formGroup]="form" (ngSubmit)="createDrone()">
        <label>
          {{ i18n.t('field.name') }}
          <input formControlName="name" name="name" autocomplete="off" />
        </label>
        <label>
          {{ i18n.t('field.description') }}
          <textarea formControlName="description" name="description" rows="2"></textarea>
        </label>
        <button type="submit" [disabled]="saving()" [class.busy]="saving()">{{ i18n.t('drones.add') }}</button>
      </form>
    </section>

    @if (loading()) {
      <app-strip-skeleton />
    } @else if (loadErrorMessage(); as message) {
      <p class="error" role="alert">{{ message }}</p>
    } @else if (drones().length === 0) {
      <app-empty-state art="drone">
        {{ i18n.t('drones.empty') }}
        <button emptyAction type="button" class="empty-action" (click)="focusNewName()">{{ i18n.t('drones.addFirst') }}</button>
      </app-empty-state>
    } @else {
      <div class="list-tools">
        <app-search-field [label]="i18n.t('search.label')" [placeholder]="i18n.t('drones.searchHint')" [(value)]="search" />
        <div class="segmented" role="group" [attr.aria-label]="i18n.t('field.status')">
          @for (option of statusOptions; track option.value) {
            <button type="button" [attr.aria-pressed]="statusFilter() === option.value" (click)="statusFilter.set(option.value)">
              {{ i18n.t(option.label) }}
            </button>
          }
        </div>
        <div class="segmented view-toggle" role="group" [attr.aria-label]="i18n.t('drones.viewLabel')">
          <button type="button" class="view-list" [attr.aria-pressed]="view() === 'list'" (click)="setView('list')" [attr.aria-label]="i18n.t('drones.viewList')" [title]="i18n.t('drones.viewList')">
            <svg class="view-icon" viewBox="0 0 20 20" aria-hidden="true">
              <rect x="2" y="3" width="3" height="3" />
              <rect x="2" y="8.5" width="3" height="3" />
              <rect x="2" y="14" width="3" height="3" />
              <line x1="7.5" y1="4.5" x2="18" y2="4.5" />
              <line x1="7.5" y1="10" x2="18" y2="10" />
              <line x1="7.5" y1="15.5" x2="18" y2="15.5" />
            </svg>
          </button>
          <button type="button" class="view-tiles" [attr.aria-pressed]="view() === 'tiles'" (click)="setView('tiles')" [attr.aria-label]="i18n.t('drones.viewTiles')" [title]="i18n.t('drones.viewTiles')">
            <svg class="view-icon" viewBox="0 0 20 20" aria-hidden="true">
              <rect x="2" y="2" width="6.5" height="6.5" />
              <rect x="11.5" y="2" width="6.5" height="6.5" />
              <rect x="2" y="11.5" width="6.5" height="6.5" />
              <rect x="11.5" y="11.5" width="6.5" height="6.5" />
            </svg>
          </button>
        </div>
      </div>

      @if (listErrorMessage(); as message) {
        <p class="error" role="alert">{{ message }}</p>
      }

      @if (visibleDrones().length === 0) {
        <app-empty-state>{{ i18n.t('drones.noMatch') }}</app-empty-state>
      } @else if (view() === 'tiles') {
      <ul class="drone-tiles">
        @for (drone of visibleDrones(); track drone.id; let index = $index) {
          @let loan = activeLoanByDrone().get(drone.id);
          <li
            [class]="'drone-tile tile-' + drone.status.toLowerCase()"
            [class.tile-overdue]="loan?.isOverdue"
            [attr.data-drone-tile]="drone.id"
            [style.animation-delay.ms]="index * 40"
          >
            <div class="drone-tile-head">
              <span class="drone-tile-bay">{{ (index + 1).toString().padStart(2, '0') }}</span>
              <span [class]="'status-' + drone.status.toLowerCase()">{{ i18n.t(statusKey(drone.status)) }}</span>
            </div>
            <a class="drone-tile-name" [routerLink]="['/drones', drone.id]">{{ drone.name }}</a>
            <p class="drone-tile-desc">{{ drone.description || i18n.t('drones.noDescription') }}</p>
            @if (loan) {
              <p class="drone-tile-loan">
                <span>{{ loan.studentGroupName }} · {{ i18n.t('loans.days', { days: '' + (loan.daysActive ?? 0) }) }}</span>
                @if (loan.isOverdue) {
                  <span class="long-running overdue">
                    {{ loan.daysOverdue === 1 ? i18n.t('loans.overdueDay') : i18n.t('loans.overdueDays', { days: '' + (loan.daysOverdue ?? 0) }) }}
                  </span>
                } @else if (loan.isDueToday) {
                  <span class="long-running due-today-badge">{{ i18n.t('loans.dueToday') }}</span>
                }
              </p>
            }
            @if (drone.defectNote) {
              <span class="strip-note defect-note">{{ i18n.t('drones.defectLabel', { defect: drone.defectNote }) }}@if (drone.defectGroupName) { ({{ drone.defectGroupName }})}</span>
            }
            @if (drone.nextReservationDate) {
              <span class="strip-note reservation-note">
                {{ i18n.t('reservations.hint', { date: (drone.nextReservationDate | date: 'dd.MM.yyyy') ?? '', group: drone.nextReservationGroup ?? '' }) }}
              </span>
            }
            <div class="drone-tile-actions">
              @if (drone.status === 'Available') {
                <button type="button" class="quiet report" (click)="askToReportDefect(drone, $event)" [disabled]="busyId() !== null">
                  {{ i18n.t('drones.reportDefect') }}<span class="visually-hidden"> {{ drone.name }}</span>
                </button>
              } @else if (drone.status === 'Defective') {
                <button type="button" class="quiet repair" (click)="askToRepair(drone, $event)" [disabled]="busyId() !== null">
                  {{ i18n.t('drones.repair') }}<span class="visually-hidden"> {{ drone.name }}</span>
                </button>
              }
              <button type="button" class="quiet edit" (click)="editInList(drone)" [disabled]="busyId() !== null">
                {{ i18n.t('action.edit') }}<span class="visually-hidden"> {{ drone.name }}</span>
              </button>
              <button type="button" class="quiet delete" (click)="askToDelete(drone, $event)" [disabled]="busyId() !== null" [class.busy]="busyId() === drone.id">
                {{ i18n.t('action.delete') }}<span class="visually-hidden"> {{ drone.name }}</span>
              </button>
            </div>
          </li>
        }
      </ul>
      } @else {
      <table>
        <thead>
          <tr>
            <th appSortHeader="name" [label]="i18n.t('field.name')" [(sort)]="sort"></th>
            <th appSortHeader="status" [label]="i18n.t('field.status')" [(sort)]="sort"></th>
            <th appSortHeader="description" [label]="i18n.t('field.description')" [(sort)]="sort"></th>
            <th><span class="visually-hidden">{{ i18n.t('field.action') }}</span></th>
          </tr>
        </thead>
        <tbody>
          @for (drone of visibleDrones(); track drone.id) {
            @if (editingId() === drone.id) {
              <tr class="editing" [formGroup]="editForm">
                <td>
                  <label class="visually-hidden" [for]="'edit-name-' + drone.id">{{ i18n.t('field.name') }}</label>
                  <input [id]="'edit-name-' + drone.id" formControlName="name" name="editName" autocomplete="off" />
                </td>
                <td [class]="'status-' + drone.status.toLowerCase()">
                  {{ i18n.t(statusKey(drone.status)) }}
                </td>
                <td [attr.data-label]="i18n.t('field.description')">
                  <label class="visually-hidden" [for]="'edit-description-' + drone.id">{{ i18n.t('field.description') }}</label>
                  <input [id]="'edit-description-' + drone.id" formControlName="description" name="editDescription" autocomplete="off" />
                </td>
                <td class="row-actions">
                  <button type="button" class="save" (click)="saveEdit(drone)" [disabled]="busyId() !== null" [class.busy]="busyId() === drone.id">
                    {{ i18n.t('action.save') }}
                  </button>
                  <button type="button" class="quiet" (click)="cancelEdit()">{{ i18n.t('dialog.cancel') }}</button>
                </td>
              </tr>
            } @else {
              <tr [attr.data-drone]="drone.id">
                <td><a [routerLink]="['/drones', drone.id]">{{ drone.name }}</a></td>
                <td [class]="'status-' + drone.status.toLowerCase()">
                  {{ i18n.t(statusKey(drone.status)) }}
                </td>
                <td [attr.data-label]="i18n.t('field.description')">
                  {{ drone.description }}
                  @if (drone.defectNote) {
                    <span class="strip-note defect-note">{{ i18n.t('drones.defectLabel', { defect: drone.defectNote }) }}@if (drone.defectGroupName) { ({{ drone.defectGroupName }})}</span>
                  }
                  @if (drone.nextReservationDate) {
                    <span class="strip-note reservation-note">
                      {{ i18n.t('reservations.hint', { date: (drone.nextReservationDate | date: 'dd.MM.yyyy') ?? '', group: drone.nextReservationGroup ?? '' }) }}
                    </span>
                  }
                </td>
                <td class="row-actions">
                  @if (drone.status === 'Available') {
                    <button type="button" class="quiet report" (click)="askToReportDefect(drone, $event)" [disabled]="busyId() !== null">
                      {{ i18n.t('drones.reportDefect') }}<span class="visually-hidden"> {{ drone.name }}</span>
                    </button>
                  } @else if (drone.status === 'Defective') {
                    <button type="button" class="quiet repair" (click)="askToRepair(drone, $event)" [disabled]="busyId() !== null">
                      {{ i18n.t('drones.repair') }}<span class="visually-hidden"> {{ drone.name }}</span>
                    </button>
                  }
                  <button type="button" class="quiet edit" (click)="startEdit(drone)" [disabled]="busyId() !== null">
                    {{ i18n.t('action.edit') }}<span class="visually-hidden"> {{ drone.name }}</span>
                  </button>
                  <button type="button" class="quiet delete" (click)="askToDelete(drone, $event)" [disabled]="busyId() !== null" [class.busy]="busyId() === drone.id">
                    {{ i18n.t('action.delete') }}<span class="visually-hidden"> {{ drone.name }}</span>
                  </button>
                </td>
              </tr>
            }
          }
        </tbody>
      </table>
      }
    }

    @if (pendingDefect(); as drone) {
      <app-confirm-dialog
        [heading]="i18n.t('drones.reportTitle', { drone: drone.name })"
        [text]="i18n.t('drones.reportText', { drone: drone.name })"
        [confirmLabel]="i18n.t('drones.reportDefect')"
        [cancelLabel]="i18n.t('dialog.cancel')"
        (confirmed)="confirmDefect()"
        (cancelled)="closeDroneDialog()"
      >
        <div class="dialog-fields">
          <label class="wide">
            {{ i18n.t('drones.defectGroup') }}
            <select name="defectGroup" (change)="defectGroupId.set(+$any($event.target).value || null)">
              <option value="" [selected]="defectGroupId() === null">{{ i18n.t('loans.chooseGroup') }}</option>
              @for (studentGroup of studentGroups(); track studentGroup.id) {
                <option [value]="studentGroup.id" [selected]="defectGroupId() === studentGroup.id">{{ studentGroup.name }}</option>
              }
            </select>
          </label>
          <label class="wide">
            {{ i18n.t('drones.defectDescription') }}
            <textarea name="defectDescription" rows="2" maxlength="500" [value]="defectDescription()" (input)="defectDescription.set($any($event.target).value)"></textarea>
          </label>
        </div>
      </app-confirm-dialog>
    }

    @if (pendingRepair(); as drone) {
      <app-confirm-dialog
        [heading]="i18n.t('drones.repairTitle', { drone: drone.name })"
        [text]="i18n.t('drones.repairText', { drone: drone.name })"
        [confirmLabel]="i18n.t('drones.repair')"
        [cancelLabel]="i18n.t('dialog.cancel')"
        (confirmed)="confirmRepair()"
        (cancelled)="closeDroneDialog()"
      />
    }

    <app-drone-trash-section [view]="view()" (restored)="loadDrones()" />

    @if (pendingDelete(); as drone) {
      <app-confirm-dialog
        [heading]="i18n.t('drones.deleteTitle', { drone: drone.name })"
        [text]="i18n.t('drones.deleteText', { drone: drone.name })"
        [confirmLabel]="i18n.t('groups.toTrash')"
        [cancelLabel]="i18n.t('dialog.cancel')"
        (confirmed)="confirmDelete()"
        (cancelled)="cancelDelete()"
      />
    }
  `,
})
export class DronesPage implements OnInit {
  private readonly api = inject(ApiService);
  private readonly toast = inject(ToastService);
  private readonly document = inject(DOCUMENT);
  private readonly injector = inject(Injector);
  private readonly trash = viewChild.required(DroneTrashSection);
  protected readonly i18n = inject(I18nService);

  protected readonly form = inject(FormBuilder).nonNullable.group({
    name: '',
    description: '',
  });

  protected readonly editForm = inject(FormBuilder).nonNullable.group({
    name: '',
    description: '',
  });

  protected readonly drones = signal<Drone[]>([]);
  /** Edit and delete work on one strip at a time (REQ-015, REQ-016). */
  protected readonly editingId = signal<number | null>(null);
  protected readonly busyId = signal<number | null>(null);
  protected readonly pendingDelete = signal<Drone | null>(null);
  /** Report a defect and mark a drone as repaired (REQ-024). */
  protected readonly pendingDefect = signal<Drone | null>(null);
  protected readonly pendingRepair = signal<Drone | null>(null);
  protected readonly defectDescription = signal('');
  /** The student group that reports the defect; the backend requires it (REQ-024). */
  protected readonly defectGroupId = signal<number | null>(null);
  protected readonly studentGroups = signal<StudentGroup[]>([]);
  protected readonly statusKey = statusKey;
  private dialogTrigger: HTMLElement | null = null;
  protected readonly listErrorMessage = signal<string | null>(null);
  private deleteTrigger: HTMLElement | null = null;
  protected readonly loadErrorMessage = signal<string | null>(null);
  protected readonly saveErrorMessage = signal<string | null>(null);
  protected readonly saving = signal(false);
  protected readonly loading = signal(true);

  /** Search and status filter narrow the loaded list in the browser (REQ-011). */
  protected readonly search = signal('');
  protected readonly statusFilter = signal<DroneStatus | 'All'>('All');
  protected readonly statusOptions = [
    { value: 'All', label: 'filter.all' },
    { value: 'Available', label: 'status.available' },
    { value: 'Loaned', label: 'status.loaned' },
    { value: 'Defective', label: 'status.defective' },
  ] as const;
  /** Counts all drones, independent of search and filter (REQ-014). */
  protected readonly overview = computed(() => {
    const drones = this.drones();
    return {
      total: drones.length,
      available: drones.filter((drone) => drone.status === 'Available').length,
      loaned: drones.filter((drone) => drone.status === 'Loaned').length,
      defective: drones.filter((drone) => drone.status === 'Defective').length,
    };
  });
  /** Sorting by a column header (REQ-020); without a choice the list keeps the order from the backend. */
  protected readonly sort = signal<SortState<string> | null>(null);
  protected readonly visibleDrones = computed(() =>
    sortItems(
      this.drones().filter(
        (drone) =>
          matchesSearch(drone.name, this.search()) &&
          (this.statusFilter() === 'All' || drone.status === this.statusFilter()),
      ),
      this.sort(),
      (drone, column): SortValue => (column === 'status' ? drone.status : column === 'description' ? drone.description : drone.name),
    ),
  );

  constructor() {
    // A new search or filter closes an open edit, so no hidden strip stays in edit mode.
    effect(() => {
      this.search();
      this.statusFilter();
      untracked(() => this.editingId.set(null));
    });
  }

  /**
   * List or tiles (REQ-052). The choice is remembered in this browser. The tiles also show who has a drone, so the
   * active loans are loaded only when the tiles are shown.
   */
  protected readonly view = signal<'list' | 'tiles'>(this.readView());
  private readonly activeLoans = signal<Loan[]>([]);
  protected readonly activeLoanByDrone = computed(
    () => new Map(this.activeLoans().filter((loan) => loan.droneId !== null).map((loan) => [loan.droneId as number, loan])),
  );
  private readonly loadLoansForTiles = effect(() => {
    if (this.view() !== 'tiles') {
      return;
    }
    this.drones();
    untracked(() =>
      this.api.listLoans('Active').subscribe({ next: (loans) => this.activeLoans.set(loans), error: () => undefined }),
    );
  });

  protected setView(view: 'list' | 'tiles'): void {
    this.view.set(view);
    try {
      this.document.defaultView?.localStorage.setItem(DRONE_VIEW_KEY, view);
    } catch {
      // Without storage the choice simply lasts until the page is left.
    }
  }

  /** Editing happens in the list, where the fields have room. */
  protected editInList(drone: Drone): void {
    this.setView('list');
    this.startEdit(drone);
  }

  private readView(): 'list' | 'tiles' {
    try {
      return this.document.defaultView?.localStorage.getItem(DRONE_VIEW_KEY) === 'tiles' ? 'tiles' : 'list';
    } catch {
      return 'list';
    }
  }

  /** The first step from an empty list: the name field of the form above (REQ-047). */
  protected focusNewName(): void {
    const field = this.document.querySelector<HTMLInputElement>('form input[name="name"]');
    field?.scrollIntoView?.({ behavior: 'smooth', block: 'center' });
    field?.focus({ preventScroll: true });
  }

  ngOnInit(): void {
    this.loadDrones();
  }

  protected loadDrones(): void {
    this.api.listDrones().subscribe({
      next: (drones) => {
        this.drones.set(drones);
        this.loadErrorMessage.set(null);
        this.loading.set(false);
      },
      error: (error: unknown) => {
        this.loadErrorMessage.set(readErrorMessage(error, this.i18n.t('error.fallback')));
        this.loading.set(false);
      },
    });
  }

  // The backend checks the name, so the form sends what was entered and shows its answer.
  protected createDrone(): void {
    if (this.saving()) {
      return;
    }

    this.saving.set(true);
    this.saveErrorMessage.set(null);

    this.api.createDrone(this.form.getRawValue()).subscribe({
      next: (created) => {
        this.saving.set(false);
        this.toast.show(this.i18n.t('toast.created', { name: created.name }));
        this.form.reset();
        this.loadDrones();
      },
      error: (error: unknown) => {
        this.saving.set(false);
        this.saveErrorMessage.set(readErrorMessage(error, this.i18n.t('error.fallback')));
      },
    });
  }

  protected startEdit(drone: Drone): void {
    this.listErrorMessage.set(null);
    this.editForm.setValue({ name: drone.name, description: drone.description });
    this.editingId.set(drone.id);
    this.focusAfterRender(`#edit-name-${drone.id}`);
  }

  protected cancelEdit(): void {
    const id = this.editingId();
    this.editingId.set(null);
    this.listErrorMessage.set(null);
    this.focusAfterRender(`[data-drone="${id}"] button.edit`);
  }

  /** Keeps the keyboard focus where the user works, also when the strip turns into a form and back. */
  private focusAfterRender(selector: string): void {
    afterNextRender(() => this.document.querySelector<HTMLElement>(selector)?.focus(), { injector: this.injector });
  }

  // The backend checks the name, so the edit sends what was entered and shows its answer.
  protected saveEdit(drone: Drone): void {
    if (this.busyId() !== null) {
      return;
    }

    this.busyId.set(drone.id);
    this.listErrorMessage.set(null);

    this.api.updateDrone(drone.id, this.editForm.getRawValue()).subscribe({
      next: (updated) => {
        this.busyId.set(null);
        this.toast.show(this.i18n.t('toast.saved', { name: updated.name }));
        this.editingId.set(null);
        this.loadDrones();
        this.focusAfterRender(`[data-drone="${drone.id}"] button.edit`);
      },
      error: (error: unknown) => {
        this.busyId.set(null);
        this.listErrorMessage.set(readErrorMessage(error, this.i18n.t('error.fallback')));
      },
    });
  }

  protected askToDelete(drone: Drone, event: Event): void {
    if (this.busyId() !== null) {
      return;
    }

    this.deleteTrigger = event.currentTarget instanceof HTMLElement ? event.currentTarget : null;
    this.pendingDelete.set(drone);
  }

  protected cancelDelete(): void {
    this.pendingDelete.set(null);
    this.deleteTrigger?.focus();
    this.deleteTrigger = null;
  }

  // Deleting moves the drone into the trash (REQ-034). The backend refuses a loaned drone; the page shows its message.
  protected confirmDelete(): void {
    const drone = this.pendingDelete();
    this.pendingDelete.set(null);
    this.deleteTrigger = null;
    if (!drone) {
      return;
    }

    this.busyId.set(drone.id);
    this.listErrorMessage.set(null);

    this.api.deleteDrone(drone.id).subscribe({
      next: () => {
        this.busyId.set(null);
        this.toast.show(this.i18n.t('toast.trashed', { name: drone.name }));
        this.loadDrones();
        this.trash().reload();
      },
      error: (error: unknown) => {
        this.busyId.set(null);
        this.listErrorMessage.set(readErrorMessage(error, this.i18n.t('error.fallback')));
      },
    });
  }

  protected askToReportDefect(drone: Drone, event: Event): void {
    this.dialogTrigger = event.currentTarget instanceof HTMLElement ? event.currentTarget : null;
    this.defectDescription.set('');
    this.defectGroupId.set(null);
    this.pendingDefect.set(drone);
    // The groups are loaded when needed, so the drone list loads as fast as before.
    this.api.listStudentGroups().subscribe({ next: (groups) => this.studentGroups.set(groups), error: () => undefined });
  }

  protected askToRepair(drone: Drone, event: Event): void {
    this.dialogTrigger = event.currentTarget instanceof HTMLElement ? event.currentTarget : null;
    this.pendingRepair.set(drone);
  }

  protected closeDroneDialog(): void {
    this.pendingDefect.set(null);
    this.pendingRepair.set(null);
    this.dialogTrigger?.focus();
    this.dialogTrigger = null;
  }

  // The backend checks the description and that the drone is not loaned; the page shows its answer.
  protected confirmDefect(): void {
    const drone = this.pendingDefect();
    this.pendingDefect.set(null);
    this.dialogTrigger = null;
    if (drone) {
      this.runOnDrone(
        drone,
        this.api.reportDefect(drone.id, this.defectDescription(), this.defectGroupId()),
        this.i18n.t('toast.defectReported', { name: drone.name }),
      );
    }
  }

  protected confirmRepair(): void {
    const drone = this.pendingRepair();
    this.pendingRepair.set(null);
    this.dialogTrigger = null;
    if (drone) {
      this.runOnDrone(drone, this.api.repairDrone(drone.id), this.i18n.t('toast.repaired', { name: drone.name }));
    }
  }

  private runOnDrone(drone: Drone, request: Observable<Drone>, success: string): void {
    this.busyId.set(drone.id);
    this.listErrorMessage.set(null);
    request.subscribe({
      next: () => {
        this.busyId.set(null);
        this.toast.show(success);
        this.loadDrones();
      },
      error: (error: unknown) => {
        this.busyId.set(null);
        this.listErrorMessage.set(readErrorMessage(error, this.i18n.t('error.fallback')));
      },
    });
  }
}
