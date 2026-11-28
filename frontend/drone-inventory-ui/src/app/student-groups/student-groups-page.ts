import { DOCUMENT } from '@angular/common';
import { afterNextRender, Component, computed, effect, inject, Injector, OnInit, signal, untracked, viewChild } from '@angular/core';
import { FormBuilder, ReactiveFormsModule } from '@angular/forms';
import { RouterLink } from '@angular/router';
import { ApiService, Loan, readErrorMessage, StudentGroup } from '../api.service';
import { I18nService } from '../i18n.service';
import { ToastService } from '../shared/toast.service';
import { ConfirmDialog } from '../shared/confirm-dialog';
import { EmptyState } from '../shared/empty-state';
import { PageHead } from '../shared/page-head';
import { SortHeader } from '../shared/sort-header';
import { SortState, sortItems, SortValue } from '../shared/sort';
import { matchesSearch, SearchField } from '../shared/search-field';
import { StripSkeleton } from '../shared/strip-skeleton';
import { MembersDialog } from './members-dialog';
import { TrashSection } from './trash-section';
import { ListView, readView, storeView, ViewToggle } from '../shared/view-toggle';

/** Where the group page remembers list or tiles (REQ-054). */
const GROUP_VIEW_KEY = 'drone-inventory.group-view';

@Component({
  selector: 'app-student-groups-page',
  imports: [ConfirmDialog, EmptyState, MembersDialog, PageHead, TrashSection, ReactiveFormsModule, RouterLink, SearchField, SortHeader, StripSkeleton, ViewToggle],
  template: `
    <app-page-head
      bay="02"
      [kicker]="i18n.t('groups.kicker')"
      [title]="i18n.t('nav.studentGroups')"
      [lede]="i18n.t('groups.lede')"
    />

    <section class="panel" aria-labelledby="new-student-group">
      <h2 id="new-student-group">{{ i18n.t('groups.new') }}</h2>

      @if (saveErrorMessage(); as message) {
        <p class="error" role="alert">{{ message }}</p>
      }

      <form [formGroup]="form" (ngSubmit)="createStudentGroup()">
        <label>
          {{ i18n.t('field.name') }}
          <input formControlName="name" name="name" autocomplete="off" />
        </label>
        <button type="submit" [disabled]="saving()" [class.busy]="saving()">{{ i18n.t('groups.add') }}</button>
      </form>
    </section>

    @if (loading()) {
      <app-strip-skeleton />
    } @else if (loadErrorMessage(); as message) {
      <p class="error" role="alert">{{ message }}</p>
    } @else if (studentGroups().length === 0) {
      <app-empty-state art="drone">
        {{ i18n.t('groups.empty') }}
        <button emptyAction type="button" class="empty-action" (click)="focusNewName()">{{ i18n.t('groups.addFirst') }}</button>
      </app-empty-state>
    } @else {
      <div class="list-tools">
        <app-search-field [label]="i18n.t('search.label')" [placeholder]="i18n.t('groups.searchHint')" [(value)]="search" />
        <app-view-toggle [view]="view()" (viewChange)="setView($event)" />
      </div>

      @if (listErrorMessage(); as message) {
        <p class="error" role="alert">{{ message }}</p>
      }

      @if (visibleStudentGroups().length === 0) {
        <app-empty-state>{{ i18n.t('groups.noMatch') }}</app-empty-state>
      } @else if (view() === 'tiles') {
      <ul class="drone-tiles group-tiles">
        @for (studentGroup of visibleStudentGroups(); track studentGroup.id; let index = $index) {
          @let loans = activeLoansByGroup().get(studentGroup.id) ?? [];
          <li
            class="drone-tile group-tile"
            [class.tile-busy]="loans.length > 0"
            [class.tile-overdue]="hasOverdue(loans)"
            [attr.data-group-tile]="studentGroup.id"
            [style.animation-delay.ms]="index * 40"
          >
            <div class="drone-tile-head">
              <span class="drone-tile-bay">{{ (index + 1).toString().padStart(2, '0') }}</span>
              @if (loans.length > 0) {
                <span class="group-tile-count">{{ i18n.t('groups.tileLoaned', { count: '' + loans.length }) }}</span>
              }
            </div>
            <a class="drone-tile-name" [routerLink]="['/student-groups', studentGroup.id]">{{ studentGroup.name }}</a>
            <p class="drone-tile-desc" [class.none]="!studentGroup.leaderName">
              {{ i18n.t('members.leader') }}: {{ studentGroup.leaderName ?? i18n.t('groups.noLeader') }}
            </p>
            @if (studentGroup.members.length > 0) {
              <p class="group-tile-members">{{ memberPreview(studentGroup) }}</p>
            }
            @for (loan of loans; track loan.id) {
              <p class="drone-tile-loan">
                <span>{{ loan.droneName }} · {{ i18n.t('loans.days', { days: '' + (loan.daysActive ?? 0) }) }}</span>
                @if (loan.isOverdue) {
                  <span class="long-running overdue">
                    {{ loan.daysOverdue === 1 ? i18n.t('loans.overdueDay') : i18n.t('loans.overdueDays', { days: '' + (loan.daysOverdue ?? 0) }) }}
                  </span>
                } @else if (loan.isDueToday) {
                  <span class="long-running due-today-badge">{{ i18n.t('loans.dueToday') }}</span>
                }
              </p>
            }
            <div class="drone-tile-actions">
              <button type="button" class="quiet members" (click)="openMembers(studentGroup, $event)" [disabled]="busyId() !== null">
                {{ i18n.t('groups.members', { count: '' + studentGroup.members.length }) }}<span class="visually-hidden"> {{ studentGroup.name }}</span>
              </button>
              <button type="button" class="quiet edit" (click)="editInList(studentGroup)" [disabled]="busyId() !== null">
                {{ i18n.t('action.edit') }}<span class="visually-hidden"> {{ studentGroup.name }}</span>
              </button>
              <button type="button" class="quiet delete" (click)="askToDelete(studentGroup, $event)" [disabled]="busyId() !== null" [class.busy]="busyId() === studentGroup.id">
                {{ i18n.t('action.delete') }}<span class="visually-hidden"> {{ studentGroup.name }}</span>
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
            <th appSortHeader="leader" [label]="i18n.t('members.leader')" [(sort)]="sort"></th>
            <th><span class="visually-hidden">{{ i18n.t('field.action') }}</span></th>
          </tr>
        </thead>
        <tbody>
          @for (studentGroup of visibleStudentGroups(); track studentGroup.id) {
            @if (editingId() === studentGroup.id) {
              <tr class="editing" [formGroup]="editForm">
                <td>
                  <label class="visually-hidden" [for]="'edit-group-' + studentGroup.id">{{ i18n.t('field.name') }}</label>
                  <input [id]="'edit-group-' + studentGroup.id" formControlName="name" name="editName" autocomplete="off" />
                </td>
                <td class="leader-cell" [attr.data-label]="i18n.t('members.leader')" [class.none]="!studentGroup.leaderName">
                  {{ studentGroup.leaderName ?? i18n.t('groups.noLeader') }}
                </td>
                <td class="row-actions">
                  <button type="button" class="save" (click)="saveEdit(studentGroup)" [disabled]="busyId() !== null" [class.busy]="busyId() === studentGroup.id">
                    {{ i18n.t('action.save') }}
                  </button>
                  <button type="button" class="quiet" (click)="cancelEdit()">{{ i18n.t('dialog.cancel') }}</button>
                </td>
              </tr>
            } @else {
              <tr [attr.data-group]="studentGroup.id">
                <td><a [routerLink]="['/student-groups', studentGroup.id]">{{ studentGroup.name }}</a></td>
                <td class="leader-cell" [attr.data-label]="i18n.t('members.leader')" [class.none]="!studentGroup.leaderName">
                  {{ studentGroup.leaderName ?? i18n.t('groups.noLeader') }}
                </td>
                <td class="row-actions">
                  <button type="button" class="quiet members" (click)="openMembers(studentGroup, $event)" [disabled]="busyId() !== null">
                    {{ i18n.t('groups.members', { count: '' + studentGroup.members.length }) }}<span class="visually-hidden"> {{ studentGroup.name }}</span>
                  </button>
                  <button type="button" class="quiet edit" (click)="startEdit(studentGroup)" [disabled]="busyId() !== null">
                    {{ i18n.t('action.edit') }}<span class="visually-hidden"> {{ studentGroup.name }}</span>
                  </button>
                  <button type="button" class="quiet delete" (click)="askToDelete(studentGroup, $event)" [disabled]="busyId() !== null" [class.busy]="busyId() === studentGroup.id">
                    {{ i18n.t('action.delete') }}<span class="visually-hidden"> {{ studentGroup.name }}</span>
                  </button>
                </td>
              </tr>
            }
          }
        </tbody>
      </table>
      }
    }

    <app-trash-section [view]="view()" (restored)="loadStudentGroups()" />

    @if (membersGroup(); as studentGroup) {
      <app-members-dialog [group]="studentGroup" (changed)="membersChanged($event)" (closed)="closeMembers()" />
    }

    @if (pendingDelete(); as studentGroup) {
      <app-confirm-dialog
        [heading]="i18n.t('groups.deleteTitle', { group: studentGroup.name })"
        [text]="i18n.t('groups.deleteText', { group: studentGroup.name })"
        [confirmLabel]="i18n.t('groups.toTrash')"
        [cancelLabel]="i18n.t('dialog.cancel')"
        (confirmed)="confirmDelete()"
        (cancelled)="cancelDelete()"
      />
    }
  `,
})
export class StudentGroupsPage implements OnInit {
  private readonly api = inject(ApiService);
  private readonly toast = inject(ToastService);
  private readonly document = inject(DOCUMENT);
  private readonly injector = inject(Injector);
  private readonly trash = viewChild.required(TrashSection);
  protected readonly i18n = inject(I18nService);

  protected readonly form = inject(FormBuilder).nonNullable.group({ name: '' });

  protected readonly editForm = inject(FormBuilder).nonNullable.group({ name: '' });

  protected readonly studentGroups = signal<StudentGroup[]>([]);
  /** Edit and delete work on one strip at a time (REQ-017). */
  protected readonly editingId = signal<number | null>(null);
  protected readonly busyId = signal<number | null>(null);
  protected readonly pendingDelete = signal<StudentGroup | null>(null);
  /** The group whose members are open in the dialog (REQ-031). */
  protected readonly membersGroup = signal<StudentGroup | null>(null);
  private membersTrigger: HTMLElement | null = null;
  protected readonly listErrorMessage = signal<string | null>(null);
  private deleteTrigger: HTMLElement | null = null;
  protected readonly loadErrorMessage = signal<string | null>(null);
  protected readonly saveErrorMessage = signal<string | null>(null);
  protected readonly saving = signal(false);
  protected readonly loading = signal(true);

  /** The search narrows the loaded list in the browser by group name (REQ-011) or member name (REQ-031). */
  protected readonly search = signal('');
  /** Sorting by the name header (REQ-020). */
  protected readonly sort = signal<SortState<string> | null>(null);
  protected readonly visibleStudentGroups = computed(() =>
    sortItems(
      this.studentGroups().filter(
        (studentGroup) =>
          matchesSearch(studentGroup.name, this.search()) ||
          studentGroup.members.some((member) => matchesSearch(member.name, this.search())),
      ),
      this.sort(),
      (studentGroup, key): SortValue => (key === 'leader' ? studentGroup.leaderName : studentGroup.name),
    ),
  );

  constructor() {
    // A new search closes an open edit, so no hidden strip stays in edit mode.
    effect(() => {
      this.search();
      untracked(() => this.editingId.set(null));
    });
  }

  /**
   * List or tiles, like on the drone page (REQ-054). The tiles show which drones a group has right now, so the active
   * loans are loaded only for them.
   */
  protected readonly view = signal<ListView>(readView(this.document, GROUP_VIEW_KEY));
  private readonly activeLoans = signal<Loan[]>([]);
  protected readonly activeLoansByGroup = computed(() => {
    const byGroup = new Map<number, Loan[]>();
    for (const loan of this.activeLoans()) {
      if (loan.studentGroupId !== null) {
        byGroup.set(loan.studentGroupId, [...(byGroup.get(loan.studentGroupId) ?? []), loan]);
      }
    }
    return byGroup;
  });
  private readonly loadLoansForTiles = effect(() => {
    if (this.view() !== 'tiles') {
      return;
    }
    this.studentGroups();
    untracked(() =>
      this.api.listLoans('Active').subscribe({ next: (loans) => this.activeLoans.set(loans), error: () => undefined }),
    );
  });

  protected setView(view: ListView): void {
    this.view.set(view);
    storeView(this.document, GROUP_VIEW_KEY, view);
  }

  /** Editing happens in the list, where the field has room. */
  protected editInList(studentGroup: StudentGroup): void {
    this.setView('list');
    this.startEdit(studentGroup);
  }

  protected hasOverdue(loans: Loan[]): boolean {
    return loans.some((loan) => loan.isOverdue);
  }

  /** The first names of a group, the leader first, so the tile says who is in it. */
  protected memberPreview(studentGroup: StudentGroup): string {
    const names = [...studentGroup.members]
      .sort((a, b) => Number(b.isLeader) - Number(a.isLeader))
      .map((member) => member.name);
    return names.length > 3 ? `${names.slice(0, 3).join(', ')} +${names.length - 3}` : names.join(', ');
  }

  /** The first step from an empty list: the name field of the form above (REQ-047). */
  protected focusNewName(): void {
    const field = this.document.querySelector<HTMLInputElement>('form input[name="name"]');
    field?.scrollIntoView?.({ behavior: 'smooth', block: 'center' });
    field?.focus({ preventScroll: true });
  }

  ngOnInit(): void {
    this.loadStudentGroups();
  }

  protected loadStudentGroups(): void {
    this.api.listStudentGroups().subscribe({
      next: (studentGroups) => {
        this.studentGroups.set(studentGroups);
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
  protected createStudentGroup(): void {
    if (this.saving()) {
      return;
    }

    this.saving.set(true);
    this.saveErrorMessage.set(null);

    this.api.createStudentGroup(this.form.getRawValue()).subscribe({
      next: (created) => {
        this.toast.show(this.i18n.t('toast.created', { name: created.name }));
        this.saving.set(false);
        this.form.reset();
        this.loadStudentGroups();
      },
      error: (error: unknown) => {
        this.saving.set(false);
        this.saveErrorMessage.set(readErrorMessage(error, this.i18n.t('error.fallback')));
      },
    });
  }

  protected startEdit(studentGroup: StudentGroup): void {
    this.listErrorMessage.set(null);
    this.editForm.setValue({ name: studentGroup.name });
    this.editingId.set(studentGroup.id);
    this.focusAfterRender(`#edit-group-${studentGroup.id}`);
  }

  protected cancelEdit(): void {
    const id = this.editingId();
    this.editingId.set(null);
    this.listErrorMessage.set(null);
    this.focusAfterRender(`[data-group="${id}"] button.edit`);
  }

  /** Keeps the keyboard focus where the user works, also when the strip turns into a form and back. */
  private focusAfterRender(selector: string): void {
    afterNextRender(() => this.document.querySelector<HTMLElement>(selector)?.focus(), { injector: this.injector });
  }

  // The backend checks the name, so the edit sends what was entered and shows its answer.
  protected saveEdit(studentGroup: StudentGroup): void {
    if (this.busyId() !== null) {
      return;
    }

    this.busyId.set(studentGroup.id);
    this.listErrorMessage.set(null);

    this.api.updateStudentGroup(studentGroup.id, this.editForm.getRawValue()).subscribe({
      next: (updated) => {
        this.toast.show(this.i18n.t('toast.saved', { name: updated.name }));
        this.busyId.set(null);
        this.editingId.set(null);
        this.loadStudentGroups();
        this.focusAfterRender(`[data-group="${studentGroup.id}"] button.edit`);
      },
      error: (error: unknown) => {
        this.busyId.set(null);
        this.listErrorMessage.set(readErrorMessage(error, this.i18n.t('error.fallback')));
      },
    });
  }

  protected openMembers(studentGroup: StudentGroup, event: Event): void {
    this.membersTrigger = event.currentTarget instanceof HTMLElement ? event.currentTarget : null;
    this.listErrorMessage.set(null);
    this.membersGroup.set(studentGroup);
  }

  /** The dialog changed the group; the row shows the new count at once, without loading the whole list. */
  protected membersChanged(changed: StudentGroup): void {
    this.studentGroups.update((groups) => groups.map((group) => (group.id === changed.id ? changed : group)));
    this.membersGroup.set(changed);
  }

  protected closeMembers(): void {
    const id = this.membersGroup()?.id;
    this.membersGroup.set(null);
    this.membersTrigger = null;
    this.focusAfterRender(`[data-group="${id}"] button.members`);
  }

  protected askToDelete(studentGroup: StudentGroup, event: Event): void {
    if (this.busyId() !== null) {
      return;
    }

    this.deleteTrigger = event.currentTarget instanceof HTMLElement ? event.currentTarget : null;
    this.pendingDelete.set(studentGroup);
  }

  protected cancelDelete(): void {
    this.pendingDelete.set(null);
    this.deleteTrigger?.focus();
    this.deleteTrigger = null;
  }

  // Deleting moves the group into the trash (REQ-033). The backend refuses a group with an active loan; the page shows its message.
  protected confirmDelete(): void {
    const studentGroup = this.pendingDelete();
    this.pendingDelete.set(null);
    this.deleteTrigger = null;
    if (!studentGroup) {
      return;
    }

    this.busyId.set(studentGroup.id);
    this.listErrorMessage.set(null);

    this.api.deleteStudentGroup(studentGroup.id).subscribe({
      next: () => {
        this.toast.show(this.i18n.t('toast.trashed', { name: studentGroup.name }));
        this.busyId.set(null);
        this.loadStudentGroups();
        this.trash().reload();
      },
      error: (error: unknown) => {
        this.busyId.set(null);
        this.listErrorMessage.set(readErrorMessage(error, this.i18n.t('error.fallback')));
      },
    });
  }
}
