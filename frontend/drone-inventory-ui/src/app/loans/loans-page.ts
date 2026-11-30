import { DatePipe } from '@angular/common';
import { Component, computed, effect, inject, OnInit, signal, untracked } from '@angular/core';
import { toSignal } from '@angular/core/rxjs-interop';
import { FormBuilder, ReactiveFormsModule } from '@angular/forms';
import { ActivatedRoute, RouterLink } from '@angular/router';
import { ApiService, Drone, Loan, readErrorMessage, ReturnLoanRequest, StudentGroup } from '../api.service';
import { I18nService } from '../i18n.service';
import { ToastService } from '../shared/toast.service';
import { ConfirmDialog } from '../shared/confirm-dialog';
import { EmptyState } from '../shared/empty-state';
import { PageHead } from '../shared/page-head';
import { SortHeader } from '../shared/sort-header';
import { loanSortValue, SortState, sortItems } from '../shared/sort';
import { StripSkeleton } from '../shared/strip-skeleton';
import { ViewService } from '../view.service';

@Component({
  selector: 'app-loans-page',
  imports: [ConfirmDialog, DatePipe, EmptyState, PageHead, ReactiveFormsModule, RouterLink, SortHeader, StripSkeleton],
  template: `
    <app-page-head
      bay="03"
      [kicker]="i18n.t('loans.kicker')"
      [title]="i18n.t('nav.loans')"
      [lede]="i18n.t('loans.lede')"
    />

    <section class="panel" aria-labelledby="new-loan">
      <h2 id="new-loan">{{ i18n.t('loans.new') }}</h2>

      @if (loadErrorMessage(); as message) {
        <p class="error" role="alert">{{ message }}</p>
      }
      @if (saveErrorMessage(); as message) {
        <p class="error" role="alert">{{ message }}</p>
      }
      @if (preselectHint(); as hint) {
        <p class="error" role="alert">{{ hint }}</p>
      }

      <form [formGroup]="form" (ngSubmit)="createLoan()">
        <label>
          {{ i18n.t('field.drone') }}
          <select formControlName="droneId" name="droneId">
            <option [ngValue]="null">{{ i18n.t('loans.chooseDrone') }}</option>
            @for (drone of availableDrones(); track drone.id) {
              <option [ngValue]="drone.id">{{ drone.name }}</option>
            }
          </select>
        </label>
        @if (reservationHint(); as hint) {
          <p class="strip-note reservation-note" role="status">{{ hint }}</p>
        }
        <label>
          {{ i18n.t('field.studentGroup') }}
          <select formControlName="studentGroupId" name="studentGroupId">
            <option [ngValue]="null">{{ i18n.t('loans.chooseGroup') }}</option>
            @for (studentGroup of studentGroups(); track studentGroup.id) {
              <option [ngValue]="studentGroup.id">{{ studentGroup.name }}</option>
            }
          </select>
        </label>
        <label>
          {{ i18n.t('field.batteries') }}
          <input type="number" formControlName="batteries" name="batteries" />
        </label>
        <label>
          {{ i18n.t('field.propellers') }}
          <input type="number" formControlName="propellers" name="propellers" />
        </label>
        <label>
          {{ i18n.t('field.dueDate') }}
          <input type="date" formControlName="dueDate" name="dueDate" [min]="today" />
        </label>
        <label class="wide">
          {{ i18n.t('field.note') }}
          <input formControlName="note" name="note" maxlength="500" autocomplete="off" [placeholder]="i18n.t('loans.noteHint')" />
        </label>
        <button type="submit" [disabled]="saving()" [class.busy]="saving()">{{ i18n.t('loans.submit') }}</button>
      </form>
    </section>

    <section aria-labelledby="active-loans">
      <h2 id="active-loans">{{ i18n.t('loans.active') }}</h2>

      @if (returnErrorMessage(); as message) {
        <p class="error" role="alert">{{ message }}</p>
      }

      @if (loadingActiveLoans()) {
        <app-strip-skeleton [rows]="2" />
      } @else if (activeLoansErrorMessage(); as message) {
        <p class="error" role="alert">{{ message }}</p>
      } @else if (activeLoans().length === 0) {
        <app-empty-state art="drone">{{ i18n.t('loans.empty') }}</app-empty-state>
      } @else if (view() === 'tiles') {
        <ul class="drone-tiles loan-tiles">
          @for (loan of sortedActiveLoans(); track loan.id; let index = $index) {
            <li
              class="drone-tile tile-loaned"
              [class.tile-overdue]="loan.isOverdue"
              [class.tile-due]="loan.isDueToday"
              [attr.data-loan-tile]="loan.id"
              [style.animation-delay.ms]="index * 40"
            >
              <div class="drone-tile-head">
                <span class="drone-tile-bay">{{ loan.loanDate | date: 'dd.MM.yyyy' }}</span>
                <span>
                  @if (loan.isOverdue) {
                    <span class="long-running overdue">
                      {{ loan.daysOverdue === 1 ? i18n.t('loans.overdueDay') : i18n.t('loans.overdueDays', { days: '' + (loan.daysOverdue ?? 0) }) }}
                    </span>
                  } @else if (loan.isDueToday) {
                    <span class="long-running due-today-badge">{{ i18n.t('loans.dueToday') }}</span>
                  }
                  @if (loan.isLongRunning) {
                    <span class="long-running">{{ i18n.t('loans.longRunning') }}</span>
                  }
                </span>
              </div>
              @if (loan.droneId !== null) {
                <a class="drone-tile-name" [routerLink]="['/drones', loan.droneId]">{{ loan.droneName }}</a>
              } @else {
                <span class="drone-tile-name former-group">{{ loan.droneName }}</span>
              }
              <p class="drone-tile-loan">
                @if (loan.studentGroupId !== null) {
                  <a [routerLink]="['/student-groups', loan.studentGroupId]">{{ loan.studentGroupName }}</a>
                } @else {
                  <span class="former-group">{{ loan.studentGroupName }}</span>
                }
                <span>· {{ i18n.t(loan.daysActive === 1 ? 'loans.day' : 'loans.days', { days: '' + (loan.daysActive ?? 0) }) }}</span>
              </p>
              <p class="drone-tile-desc">
                {{ i18n.t('field.batteries') }} {{ loan.batteries }} · {{ i18n.t('field.propellers') }} {{ loan.propellers }}
                @if (loan.dueDate) {
                  <br />{{ i18n.t('loans.dueOn', { date: (loan.dueDate | date: 'dd.MM.yyyy') ?? '' }) }}
                }
              </p>
              @if (loan.note) {
                <span class="strip-note">{{ loan.note }}</span>
              }
              <div class="drone-tile-actions">
                <button type="button" (click)="askToReturn(loan, $event)" [disabled]="returningId() !== null" [class.busy]="returningId() === loan.id">
                  {{ i18n.t('loans.return') }}<span class="visually-hidden"> {{ loan.droneName }}</span>
                </button>
              </div>
            </li>
          }
        </ul>
      } @else {
        <table>
          <thead>
            <tr>
              <th appSortHeader="group" [label]="i18n.t('field.studentGroup')" [(sort)]="sort"></th>
              <th appSortHeader="drone" [label]="i18n.t('field.drone')" [(sort)]="sort"></th>
              <th appSortHeader="batteries" [label]="i18n.t('field.batteries')" [(sort)]="sort"></th>
              <th appSortHeader="propellers" [label]="i18n.t('field.propellers')" [(sort)]="sort"></th>
              <th appSortHeader="loanDate" [label]="i18n.t('field.loanDate')" [(sort)]="sort"></th>
              <th appSortHeader="duration" [label]="i18n.t('field.duration')" [(sort)]="sort"></th>
              <th><span class="visually-hidden">{{ i18n.t('field.action') }}</span></th>
            </tr>
          </thead>
          <tbody>
            @for (loan of sortedActiveLoans(); track loan.id) {
              <tr [class.long-loan]="loan.isLongRunning" [class.overdue-loan]="loan.isOverdue" [class.due-today]="loan.isDueToday">
                <td>
                  @if (loan.studentGroupId !== null) {
                    <a [routerLink]="['/student-groups', loan.studentGroupId]">{{ loan.studentGroupName }}</a>
                  } @else {
                    <span class="former-group">{{ loan.studentGroupName }}</span>
                  }
                </td>
                <td [attr.data-label]="i18n.t('field.drone')">@if (loan.droneId !== null) {<a [routerLink]="['/drones', loan.droneId]">{{ loan.droneName }}</a>} @else {<span class="former-group">{{ loan.droneName }}</span>}@if (loan.note) {<span class="strip-note">{{ loan.note }}</span>}</td>
                <td [attr.data-label]="i18n.t('field.batteries')">{{ loan.batteries }}</td>
                <td [attr.data-label]="i18n.t('field.propellers')">{{ loan.propellers }}</td>
                <td [attr.data-label]="i18n.t('field.loanDate')">{{ loan.loanDate | date: 'dd.MM.yyyy' }}</td>
                <td class="duration" [attr.data-label]="i18n.t('field.duration')">
                  <span>{{ i18n.t(loan.daysActive === 1 ? 'loans.day' : 'loans.days', { days: '' + (loan.daysActive ?? 0) }) }}</span>
                  @if (loan.isLongRunning) {
                    <span class="long-running">{{ i18n.t('loans.longRunning') }}</span>
                  }
                  @if (loan.isOverdue) {
                    <span class="long-running overdue">
                      {{ loan.daysOverdue === 1 ? i18n.t('loans.overdueDay') : i18n.t('loans.overdueDays', { days: '' + (loan.daysOverdue ?? 0) }) }}
                    </span>
                  }
                  @if (loan.isDueToday) {
                    <span class="long-running due-today-badge">{{ i18n.t('loans.dueToday') }}</span>
                  }
                  @if (loan.dueDate) {
                    <span class="due">{{ i18n.t('loans.dueOn', { date: (loan.dueDate | date: 'dd.MM.yyyy') ?? '' }) }}</span>
                  }
                </td>
                <td>
                  <button
                    type="button"
                    (click)="askToReturn(loan, $event)"
                    [disabled]="returningId() !== null"
                    [class.busy]="returningId() === loan.id"
                  >
                    {{ i18n.t('loans.return') }}<span class="visually-hidden"> {{ loan.droneName }}</span>
                  </button>
                </td>
              </tr>
            }
          </tbody>
        </table>
      }
    </section>

    @if (pendingReturn(); as loan) {
      <app-confirm-dialog
        [heading]="i18n.t('loans.confirmTitle', { drone: loan.droneName })"
        [text]="i18n.t('loans.confirmText', { drone: loan.droneName, group: loan.studentGroupName })"
        [confirmLabel]="i18n.t('loans.return')"
        [cancelLabel]="i18n.t('dialog.cancel')"
        (confirmed)="confirmReturn()"
        (cancelled)="cancelReturn()"
      >
        <div class="dialog-fields">
          <label>
            {{ i18n.t('loans.returnedBatteries') }}
            <input type="number" name="returnedBatteries" min="0" [max]="loan.batteries" [value]="returnedBatteries()" (input)="returnedBatteries.set(numberOf($event))" />
          </label>
          <label>
            {{ i18n.t('loans.returnedPropellers') }}
            <input type="number" name="returnedPropellers" min="0" [max]="loan.propellers" [value]="returnedPropellers()" (input)="returnedPropellers.set(numberOf($event))" />
          </label>
          <label class="wide">
            {{ i18n.t('loans.defect') }}
            <textarea name="defect" rows="2" maxlength="500" [placeholder]="i18n.t('loans.defectHint')" [value]="defect()" (input)="defect.set($any($event.target).value)"></textarea>
          </label>
        </div>
      </app-confirm-dialog>
    }
  `,
})
export class LoansPage implements OnInit {
  private readonly api = inject(ApiService);
  protected readonly i18n = inject(I18nService);
  /** List or tiles as chosen in the settings (REQ-057). */
  protected readonly view = inject(ViewService).view;

  protected readonly form = inject(FormBuilder).group({
    droneId: null as number | null,
    studentGroupId: null as number | null,
    batteries: 0 as number | null,
    propellers: 0 as number | null,
    dueDate: '',
    note: '',
  });

  /** The next reservation of the chosen drone, so nobody loans it into a reserved day by surprise (REQ-029). */
  private readonly chosenDroneId = toSignal(this.form.controls.droneId.valueChanges, { initialValue: null });
  protected readonly reservationHint = computed(() => {
    const drone = this.drones().find((candidate) => candidate.id === this.chosenDroneId());
    if (!drone?.nextReservationDate) {
      return null;
    }
    const [year, month, day] = drone.nextReservationDate.split('-');
    return this.i18n.t('reservations.loanHint', { drone: drone.name, date: `${day}.${month}.${year}`, group: drone.nextReservationGroup ?? '' });
  });

  /** Today as yyyy-MM-dd for the date field; the backend checks the date again (REQ-022). */
  protected readonly today = LoansPage.localDate(new Date());

  protected readonly drones = signal<Drone[]>([]);
  /** Only drones that can be loaned are offered; loaned and defective ones stay out of the choice (REQ-007). */
  protected readonly availableDrones = computed(() => this.drones().filter((drone) => drone.status === 'Available'));
  protected readonly studentGroups = signal<StudentGroup[]>([]);
  protected readonly loadErrorMessage = signal<string | null>(null);
  protected readonly saveErrorMessage = signal<string | null>(null);
  private readonly toast = inject(ToastService);
  protected readonly saving = signal(false);
  protected readonly activeLoans = signal<Loan[]>([]);
  /** Sorting by a column header (REQ-020); without a choice the newest loan stays first. */
  protected readonly sort = signal<SortState<string> | null>(null);
  protected readonly sortedActiveLoans = computed(() =>
    sortItems(
      this.activeLoans(),
      this.sort(),
      loanSortValue,
    ),
  );
  protected readonly activeLoansErrorMessage = signal<string | null>(null);
  protected readonly returnErrorMessage = signal<string | null>(null);
  protected readonly returningId = signal<number | null>(null);
  protected readonly loadingActiveLoans = signal(true);

  ngOnInit(): void {
    this.loadChoices();
    this.loadActiveLoans();
  }

  protected loadActiveLoans(): void {
    this.api.listLoans('Active').subscribe({
      next: (loans) => {
        this.activeLoans.set(loans);
        this.activeLoansErrorMessage.set(null);
        this.loadingActiveLoans.set(false);
      },
      error: (error: unknown) => {
        this.activeLoansErrorMessage.set(this.errorMessage(error));
        this.loadingActiveLoans.set(false);
      },
    });
  }

  protected loadChoices(): void {
    this.loadErrorMessage.set(null);
    this.api.listDrones().subscribe({
      next: (drones) => {
        this.drones.set(drones);
        this.preselectRequestedDrone(drones);
      },
      error: (error: unknown) => this.loadErrorMessage.set(this.errorMessage(error)),
    });
    this.api.listStudentGroups().subscribe({
      next: (studentGroups) => this.studentGroups.set(studentGroups),
      error: (error: unknown) => this.loadErrorMessage.set(this.errorMessage(error)),
    });
  }

  /**
   * A QR code on a drone case opens /loans?drone=<id> (REQ-026). An available drone is chosen in the form,
   * otherwise the page says why it cannot be loaned. The address is read once, when the page opens.
   */
  private readonly requestedDroneId = signal((() => {
    const value = Number(inject(ActivatedRoute).snapshot.queryParamMap.get('drone'));
    return Number.isInteger(value) && value > 0 ? value : null;
  })());
  private preselectDone = false;

  protected readonly preselectHint = computed(() => {
    const id = this.requestedDroneId();
    const drones = this.drones();
    if (id === null || drones.length === 0) {
      return null;
    }

    const drone = drones.find((candidate) => candidate.id === id);
    if (!drone) {
      return this.i18n.t('loans.preselectUnknown');
    }
    if (drone.status === 'Loaned') {
      // The return dialog opens by itself and says everything; a hint is needed only without the loan.
      if (this.qrReturnOpened()) {
        return null;
      }
      const group = this.activeLoans().find((loan) => loan.droneId === id)?.studentGroupName;
      return group
        ? this.i18n.t('loans.preselectLoaned', { drone: drone.name, group })
        : this.i18n.t('loans.preselectLoanedNoGroup', { drone: drone.name });
    }
    if (drone.status === 'Defective') {
      return this.i18n.t('loans.preselectDefective', { drone: drone.name });
    }
    return null;
  });

  private preselectRequestedDrone(drones: Drone[]): void {
    if (this.preselectDone || this.requestedDroneId() === null) {
      return;
    }

    this.preselectDone = true;
    const drone = drones.find((candidate) => candidate.id === this.requestedDroneId());
    if (drone?.status === 'Available') {
      this.form.controls.droneId.setValue(drone.id);
    }
  }

  /**
   * A QR code of a loaned drone opens its return right away (REQ-046): scan the case, check the parts, confirm.
   * It happens once, as soon as the drones and the active loans are there.
   */
  private readonly qrReturnOpened = signal(false);
  private readonly openReturnFromQr = effect(() => {
    const id = this.requestedDroneId();
    const drone = this.drones().find((candidate) => candidate.id === id);
    const loan = this.activeLoans().find((candidate) => candidate.droneId === id);
    if (untracked(this.qrReturnOpened) || id === null || drone?.status !== 'Loaned' || !loan) {
      return;
    }

    this.qrReturnOpened.set(true);
    untracked(() => this.openReturn(loan, null));
  });

  /** The loan waiting for the answer of the confirmation dialog (REQ-013). */
  protected readonly pendingReturn = signal<Loan | null>(null);
  private returnTrigger: HTMLElement | null = null;

  protected askToReturn(loan: Loan, event: Event): void {
    if (this.returningId() !== null) {
      return;
    }

    this.openReturn(loan, event.currentTarget instanceof HTMLElement ? event.currentTarget : null);
  }

  private openReturn(loan: Loan, trigger: HTMLElement | null): void {
    this.returnTrigger = trigger;
    // The dialog suggests the loaned quantities; the user corrects what is missing (REQ-023).
    this.returnedBatteries.set(loan.batteries);
    this.returnedPropellers.set(loan.propellers);
    this.defect.set('');
    this.pendingReturn.set(loan);
  }

  protected confirmReturn(): void {
    const loan = this.pendingReturn();
    this.pendingReturn.set(null);
    this.returnTrigger = null;
    if (loan) {
      this.returnLoan(loan, {
        items: [
          { type: 'Battery', returnedQuantity: this.returnedBatteries() },
          { type: 'Propeller', returnedQuantity: this.returnedPropellers() },
        ],
        defect: this.defect().trim() ? this.defect() : null,
      });
    }
  }

  // Cancelling sends nothing and gives the focus back to the button that opened the dialog.
  protected cancelReturn(): void {
    this.pendingReturn.set(null);
    this.returnTrigger?.focus();
    this.returnTrigger = null;
  }

  // The backend decides whether the loan can still be returned, so the view only shows its answer.
  protected readonly returnedBatteries = signal<number | null>(0);
  protected readonly returnedPropellers = signal<number | null>(0);
  protected readonly defect = signal('');

  protected numberOf(event: Event): number | null {
    const value = (event.target as HTMLInputElement).value;
    return value === '' ? null : Number(value);
  }

  private returnLoan(loan: Loan, request: ReturnLoanRequest): void {
    if (this.returningId() !== null) {
      return;
    }

    this.returningId.set(loan.id);
    this.returnErrorMessage.set(null);

    this.api.returnLoan(loan.id, request).subscribe({
      next: (returnedLoan) => {
        this.returningId.set(null);
        this.toast.show(this.i18n.t('loans.returned', { drone: returnedLoan.droneName }));
        this.loadActiveLoans();
        this.loadChoices();
      },
      error: (error: unknown) => {
        this.returningId.set(null);
        this.returnErrorMessage.set(this.errorMessage(error));
        this.loadActiveLoans();
      },
    });
  }

  // The backend decides whether the loan is allowed, so the form sends what was entered and shows its answer.
  protected createLoan(): void {
    if (this.saving()) {
      return;
    }

    const value = this.form.getRawValue();
    this.saving.set(true);
    this.saveErrorMessage.set(null);

    this.api
      .createLoan({
        droneId: value.droneId,
        studentGroupId: value.studentGroupId,
        items: [
          { type: 'Battery', quantity: value.batteries },
          { type: 'Propeller', quantity: value.propellers },
        ],
        note: value.note?.trim() ? value.note : null,
        dueDate: value.dueDate || null,
      })
      .subscribe({
        next: (loan) => {
          this.saving.set(false);
          this.toast.show(this.i18n.t('loans.saved', { drone: loan.droneName, group: loan.studentGroupName }));
          // The QR code has done its job; its hint would now only confuse.
          this.requestedDroneId.set(null);
          this.form.reset({ droneId: null, studentGroupId: null, batteries: 0, propellers: 0, dueDate: '', note: '' });
          this.loadChoices();
          this.loadActiveLoans();
        },
        error: (error: unknown) => {
          this.saving.set(false);
          this.saveErrorMessage.set(this.errorMessage(error));
        },
      });
  }

  private errorMessage(error: unknown): string {
    return readErrorMessage(error, this.i18n.t('error.fallback'));
  }

  private static localDate(date: Date): string {
    const month = String(date.getMonth() + 1).padStart(2, '0');
    const day = String(date.getDate()).padStart(2, '0');
    return `${date.getFullYear()}-${month}-${day}`;
  }
}
