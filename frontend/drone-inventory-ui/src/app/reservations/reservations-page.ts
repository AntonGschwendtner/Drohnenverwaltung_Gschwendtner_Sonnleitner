import { DatePipe, DOCUMENT } from '@angular/common';
import { Component, computed, inject, OnInit, signal } from '@angular/core';
import { FormBuilder, ReactiveFormsModule } from '@angular/forms';
import { RouterLink } from '@angular/router';
import { forkJoin } from 'rxjs';
import { ApiService, Drone, readErrorMessage, Reservation, StudentGroup } from '../api.service';
import { I18nService } from '../i18n.service';
import { ToastService } from '../shared/toast.service';
import { ConfirmDialog } from '../shared/confirm-dialog';
import { EmptyState } from '../shared/empty-state';
import { PageHead } from '../shared/page-head';
import { StripSkeleton } from '../shared/strip-skeleton';
import { ViewService } from '../view.service';

/**
 * Reserving a drone for a student group on one day, the upcoming reservations and cancelling them (REQ-027, REQ-028).
 * The backend checks every rule; the form only offers drones that are not defective.
 */
@Component({
  selector: 'app-reservations-page',
  imports: [ConfirmDialog, DatePipe, EmptyState, PageHead, ReactiveFormsModule, RouterLink, StripSkeleton],
  template: `
    <app-page-head bay="05" [kicker]="i18n.t('reservations.kicker')" [title]="i18n.t('nav.reservations')" [lede]="i18n.t('reservations.lede')" />

    <section class="panel" aria-labelledby="new-reservation">
      <h2 id="new-reservation">{{ i18n.t('reservations.new') }}</h2>

      @if (saveErrorMessage(); as message) {
        <p class="error" role="alert">{{ message }}</p>
      }

      <form [formGroup]="form" (ngSubmit)="reserve()">
        <label>
          {{ i18n.t('field.drone') }}
          <select formControlName="droneId" name="droneId">
            <option [ngValue]="null">{{ i18n.t('loans.chooseDrone') }}</option>
            @for (drone of reservableDrones(); track drone.id) {
              <option [ngValue]="drone.id">{{ drone.name }}</option>
            }
          </select>
        </label>
        <label>
          {{ i18n.t('field.studentGroup') }}
          <select formControlName="studentGroupId" name="studentGroupId">
            <option [ngValue]="null">{{ i18n.t('loans.chooseGroup') }}</option>
            @for (group of studentGroups(); track group.id) {
              <option [ngValue]="group.id">{{ group.name }}</option>
            }
          </select>
        </label>
        <label>
          {{ i18n.t('reservations.day') }}
          <input type="date" formControlName="date" name="date" [min]="today" />
        </label>
        <button type="submit" [disabled]="saving()" [class.busy]="saving()">{{ i18n.t('reservations.reserve') }}</button>
      </form>
    </section>

    @if (!loading() && drones().length > 0) {
      <section class="week" aria-labelledby="reservation-week">
        <div class="week-head">
          <h2 id="reservation-week">{{ i18n.t('week.title') }}</h2>
          <div class="week-nav">
            <button type="button" class="quiet week-prev" (click)="moveWeek(-1)" [attr.aria-label]="i18n.t('week.previous')">←</button>
            <span class="week-range">{{ weekDays()[0].iso | date: 'dd.MM.' }} – {{ weekDays()[6].iso | date: 'dd.MM.yyyy' }}</span>
            <button type="button" class="quiet week-next" (click)="moveWeek(1)" [attr.aria-label]="i18n.t('week.next')">→</button>
            @if (weekOffset() !== startWeek) {
              <button type="button" class="quiet week-now" (click)="weekOffset.set(startWeek)">{{ i18n.t('week.thisWeek') }}</button>
            }
          </div>
        </div>
        <div class="week-scroll">
          <table class="week-grid">
            <thead>
              <tr>
                <th scope="col">{{ i18n.t('field.drone') }}</th>
                @for (day of weekDays(); track day.iso) {
                  <th scope="col" [class.week-today]="day.iso === today" [class.week-weekend]="day.weekend">
                    <span class="week-dayname">{{ day.name }}</span>
                    <span class="week-date">{{ day.iso | date: 'dd.MM.' }}</span>
                  </th>
                }
              </tr>
            </thead>
            <tbody>
              @for (drone of drones(); track drone.id) {
                <tr [attr.data-week-drone]="drone.id">
                  <th scope="row">{{ drone.name }}</th>
                  @for (day of weekDays(); track day.iso) {
                    @let reservation = reservationAt().get(drone.id + '|' + day.iso);
                    <td [class.week-today]="day.iso === today" [class.week-weekend]="day.weekend">
                      @if (reservation) {
                        <span class="week-booked" [title]="reservation.studentGroupName">{{ reservation.studentGroupName }}</span>
                      } @else if (day.iso >= today && drone.status !== 'Defective') {
                        <button
                          type="button"
                          class="week-free"
                          (click)="pick(drone, day.iso)"
                          [attr.aria-label]="i18n.t('week.reserve', { drone: drone.name, date: (day.iso | date: 'dd.MM.yyyy') ?? '' })"
                        >+</button>
                      }
                    </td>
                  }
                </tr>
              }
            </tbody>
          </table>
        </div>
      </section>
    }

    <section aria-labelledby="upcoming-reservations">
      <h2 id="upcoming-reservations">{{ i18n.t('reservations.upcoming') }}</h2>
      @if (loading()) {
        <app-strip-skeleton />
      } @else if (loadErrorMessage(); as message) {
        <p class="error" role="alert">{{ message }}</p>
      } @else if (reservations().length === 0) {
        <app-empty-state art="drone">{{ i18n.t('reservations.empty') }}</app-empty-state>
      } @else {
        @if (listErrorMessage(); as message) {
          <p class="error" role="alert">{{ message }}</p>
        }
        @if (view() === 'tiles') {
          <ul class="drone-tiles reservation-tiles">
            @for (reservation of reservations(); track reservation.id; let index = $index) {
              <li
                class="drone-tile tile-reserved"
                [class.tile-due]="reservation.isToday"
                [attr.data-reservation]="reservation.id"
                [style.animation-delay.ms]="index * 40"
              >
                <div class="drone-tile-head">
                  <span class="drone-tile-bay">{{ weekday(reservation.date) }} {{ reservation.date | date: 'dd.MM.yyyy' }}</span>
                  @if (reservation.isToday) {
                    <span class="long-running due-today-badge">{{ i18n.t('reservations.today') }}</span>
                  }
                </div>
                <a class="drone-tile-name" [routerLink]="['/drones', reservation.droneId]">{{ reservation.droneName }}</a>
                <p class="drone-tile-loan">
                  <a [routerLink]="['/student-groups', reservation.studentGroupId]">{{ reservation.studentGroupName }}</a>
                </p>
                @if (reservation.droneIsLoaned) {
                  <span class="strip-note">{{ i18n.t('reservations.loanedNow') }}</span>
                }
                <div class="drone-tile-actions">
                  <button type="button" class="quiet cancel-reservation" (click)="askToCancel(reservation, $event)" [disabled]="busyId() !== null">
                    {{ i18n.t('reservations.cancel') }}<span class="visually-hidden"> {{ reservation.droneName }}</span>
                  </button>
                </div>
              </li>
            }
          </ul>
        } @else {
        <table>
          <thead>
            <tr>
              <th>{{ i18n.t('reservations.day') }}</th>
              <th>{{ i18n.t('field.drone') }}</th>
              <th>{{ i18n.t('field.studentGroup') }}</th>
              <th><span class="visually-hidden">{{ i18n.t('field.action') }}</span></th>
            </tr>
          </thead>
          <tbody>
            @for (reservation of reservations(); track reservation.id) {
              <tr [attr.data-reservation]="reservation.id" [class.due-today]="reservation.isToday">
                <td>
                  {{ reservation.date | date: 'dd.MM.yyyy' }}
                  @if (reservation.isToday) {
                    <span class="long-running due-today-badge">{{ i18n.t('reservations.today') }}</span>
                  }
                </td>
                <td [attr.data-label]="i18n.t('field.drone')">
                  <a [routerLink]="['/drones', reservation.droneId]">{{ reservation.droneName }}</a>
                  @if (reservation.droneIsLoaned) {
                    <span class="strip-note">{{ i18n.t('reservations.loanedNow') }}</span>
                  }
                </td>
                <td [attr.data-label]="i18n.t('field.studentGroup')">
                  <a [routerLink]="['/student-groups', reservation.studentGroupId]">{{ reservation.studentGroupName }}</a>
                </td>
                <td class="row-actions">
                  <button type="button" class="quiet cancel-reservation" (click)="askToCancel(reservation, $event)" [disabled]="busyId() !== null">
                    {{ i18n.t('reservations.cancel') }}<span class="visually-hidden"> {{ reservation.droneName }}</span>
                  </button>
                </td>
              </tr>
            }
          </tbody>
        </table>
        }
      }
    </section>

    @if (pendingCancel(); as reservation) {
      <app-confirm-dialog
        [heading]="i18n.t('reservations.cancelTitle')"
        [text]="i18n.t('reservations.cancelText', { drone: reservation.droneName, group: reservation.studentGroupName, date: (reservation.date | date: 'dd.MM.yyyy') ?? '' })"
        [confirmLabel]="i18n.t('reservations.cancel')"
        [cancelLabel]="i18n.t('dialog.cancel')"
        (confirmed)="confirmCancel()"
        (cancelled)="dismissCancel()"
      />
    }
  `,
})
export class ReservationsPage implements OnInit {
  private readonly api = inject(ApiService);
  protected readonly i18n = inject(I18nService);
  private readonly document = inject(DOCUMENT);
  /** List or tiles as chosen in the settings (REQ-057); the week overview stays a grid. */
  protected readonly view = inject(ViewService).view;

  protected readonly today = ReservationsPage.localDate(new Date());
  protected readonly form = inject(FormBuilder).group({
    droneId: [null as number | null],
    studentGroupId: [null as number | null],
    date: [this.today],
  });

  protected readonly drones = signal<Drone[]>([]);
  protected readonly studentGroups = signal<StudentGroup[]>([]);
  protected readonly reservations = signal<Reservation[]>([]);
  protected readonly loading = signal(true);
  protected readonly saving = signal(false);
  protected readonly busyId = signal<number | null>(null);
  protected readonly loadErrorMessage = signal<string | null>(null);
  protected readonly saveErrorMessage = signal<string | null>(null);
  protected readonly listErrorMessage = signal<string | null>(null);
  private readonly toast = inject(ToastService);
  protected readonly pendingCancel = signal<Reservation | null>(null);
  private cancelTrigger: HTMLElement | null = null;

  /** A defective drone cannot be reserved (decision of 2026-11-12); a loaned one can. */
  protected readonly reservableDrones = computed(() => this.drones().filter((drone) => drone.status !== 'Defective'));

  ngOnInit(): void {
    forkJoin({
      drones: this.api.listDrones(),
      groups: this.api.listStudentGroups(),
      reservations: this.api.listReservations(),
    }).subscribe({
      next: ({ drones, groups, reservations }) => {
        this.drones.set(drones);
        this.studentGroups.set(groups);
        this.reservations.set(reservations);
        this.loading.set(false);
      },
      error: (error: unknown) => {
        this.loadErrorMessage.set(readErrorMessage(error, this.i18n.t('error.fallback')));
        this.loading.set(false);
      },
    });
  }

  // The backend checks day, drone, group and double reservations; the form shows its answer.
  /**
   * The week overview (REQ-053): drones as rows, Monday to Sunday as columns. A reserved day shows the group; a free
   * day from today on can be chosen and fills the form above.
   */
  // On Saturday and Sunday the week is nearly over, so the overview starts with the next one.
  protected readonly startWeek = [0, 6].includes(new Date().getDay()) ? 1 : 0;
  protected readonly weekOffset = signal(this.startWeek);
  protected readonly weekDays = computed(() => {
    const names = this.i18n.language() === 'de' ? ['Mo', 'Di', 'Mi', 'Do', 'Fr', 'Sa', 'So'] : ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];
    const now = new Date();
    const monday = new Date(now.getFullYear(), now.getMonth(), now.getDate() - ((now.getDay() + 6) % 7) + this.weekOffset() * 7);
    return names.map((name, index) => {
      const date = new Date(monday.getFullYear(), monday.getMonth(), monday.getDate() + index);
      return { name, iso: ReservationsPage.localDate(date), weekend: index >= 5 };
    });
  });
  protected readonly reservationAt = computed(
    () => new Map(this.reservations().map((reservation) => [`${reservation.droneId}|${reservation.date}`, reservation])),
  );

  /** The short name of the weekday of a reservation tile. */
  protected weekday(iso: string): string {
    const names = this.i18n.language() === 'de' ? ['So', 'Mo', 'Di', 'Mi', 'Do', 'Fr', 'Sa'] : ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
    const [year, month, day] = iso.split('-').map(Number);
    return names[new Date(year, month - 1, day).getDay()];
  }

  protected moveWeek(step: number): void {
    this.weekOffset.update((offset) => offset + step);
  }

  /** A free day fills drone and date; the group is still to choose, so it gets the focus. */
  protected pick(drone: Drone, date: string): void {
    this.form.patchValue({ droneId: drone.id, date });
    this.saveErrorMessage.set(null);
    const group = this.document.querySelector<HTMLSelectElement>('select[name="studentGroupId"]');
    group?.scrollIntoView?.({ behavior: 'smooth', block: 'center' });
    group?.focus({ preventScroll: true });
  }

  protected reserve(): void {
    if (this.saving()) {
      return;
    }

    const value = this.form.getRawValue();
    this.saving.set(true);
    this.saveErrorMessage.set(null);
    this.api.createReservation({ droneId: value.droneId, studentGroupId: value.studentGroupId, date: value.date || null }).subscribe({
      next: (reservation) => {
        this.saving.set(false);
        this.toast.show(this.i18n.t('reservations.saved', { drone: reservation.droneName, group: reservation.studentGroupName }));
        this.form.reset({ droneId: null, studentGroupId: null, date: this.today });
        this.loadReservations();
      },
      error: (error: unknown) => {
        this.saving.set(false);
        this.saveErrorMessage.set(readErrorMessage(error, this.i18n.t('error.fallback')));
      },
    });
  }

  protected askToCancel(reservation: Reservation, event: Event): void {
    this.cancelTrigger = event.currentTarget instanceof HTMLElement ? event.currentTarget : null;
    this.pendingCancel.set(reservation);
  }

  protected dismissCancel(): void {
    this.pendingCancel.set(null);
    this.cancelTrigger?.focus();
    this.cancelTrigger = null;
  }

  protected confirmCancel(): void {
    const reservation = this.pendingCancel();
    this.pendingCancel.set(null);
    this.cancelTrigger = null;
    if (!reservation) {
      return;
    }

    this.busyId.set(reservation.id);
    this.listErrorMessage.set(null);
    this.api.cancelReservation(reservation.id).subscribe({
      next: () => {
        this.busyId.set(null);
        this.reservations.update((list) => list.filter((candidate) => candidate.id !== reservation.id));
      },
      error: (error: unknown) => {
        this.busyId.set(null);
        this.listErrorMessage.set(readErrorMessage(error, this.i18n.t('error.fallback')));
      },
    });
  }

  private loadReservations(): void {
    this.api.listReservations().subscribe({
      next: (reservations) => this.reservations.set(reservations),
      error: (error: unknown) => this.listErrorMessage.set(readErrorMessage(error, this.i18n.t('error.fallback'))),
    });
  }

  private static localDate(date: Date): string {
    const month = String(date.getMonth() + 1).padStart(2, '0');
    const day = String(date.getDate()).padStart(2, '0');
    return `${date.getFullYear()}-${month}-${day}`;
  }
}
