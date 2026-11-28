import { Component, computed, inject, input } from '@angular/core';
import { DefectReport, Loan } from '../api.service';
import { I18nService } from '../i18n.service';

interface Bar {
  id: number;
  left: number;
  width: number;
  color: number;
  active: boolean;
  title: string;
}

interface Dot {
  id: number;
  left: number;
  open: boolean;
  title: string;
}

const DAY_MS = 24 * 60 * 60 * 1000;
const COLORS = 6;
const MONTHS = {
  en: ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'],
  de: ['Jän', 'Feb', 'Mär', 'Apr', 'Mai', 'Jun', 'Jul', 'Aug', 'Sep', 'Okt', 'Nov', 'Dez'],
};

/** Days since 1970 for an ISO date such as "2026-08-19", without time zones getting in the way. */
function day(date: string): number {
  const [year, month, dayOfMonth] = date.split('-').map(Number);
  return Date.UTC(year, month - 1, dayOfMonth) / DAY_MS;
}

function format(date: string): string {
  const [year, month, dayOfMonth] = date.split('-');
  return `${dayOfMonth}.${month}.${year}`;
}

function today(): string {
  const now = new Date();
  return `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}-${String(now.getDate()).padStart(2, '0')}`;
}

/**
 * The life of a drone at a glance (REQ-051): every loan is a bar in the colour of its group, from the loan to the
 * return; an active loan runs to today. Damage reports are red marks above the bars. The tables below hold the
 * details, so the picture itself is a single image for screen readers.
 */
@Component({
  selector: 'app-loan-timeline',
  template: `
    @if (bars().length > 0 || dots().length > 0) {
      <section class="timeline" aria-labelledby="drone-timeline">
        <h2 id="drone-timeline">{{ i18n.t('timeline.title') }}</h2>
        <div class="timeline-frame" role="img" [attr.aria-label]="summary()">
          <div class="timeline-defects">
            @for (dot of dots(); track dot.id) {
              <span class="timeline-defect" [class.open]="dot.open" [style.left.%]="dot.left" [title]="dot.title"></span>
            }
          </div>
          <div class="timeline-track">
            @for (bar of bars(); track bar.id) {
              <span
                [class]="'timeline-bar tl-color-' + bar.color"
                [class.active]="bar.active"
                [style.left.%]="bar.left"
                [style.width.%]="bar.width"
                [style.animation-delay.ms]="$index * 60"
                [title]="bar.title"
              ></span>
            }
          </div>
          <div class="timeline-axis">
            @for (tick of ticks(); track tick.left) {
              <span class="timeline-tick" [style.left.%]="tick.left">{{ tick.label }}</span>
            }
            <span class="timeline-today">{{ i18n.t('timeline.today') }}</span>
          </div>
        </div>
        <ul class="timeline-legend">
          @for (entry of legend(); track entry.name) {
            <li><span [class]="'timeline-swatch tl-color-' + entry.color"></span>{{ entry.name }}</li>
          }
          @if (dots().length > 0) {
            <li><span class="timeline-swatch timeline-swatch-defect"></span>{{ i18n.t('timeline.defect') }}</li>
          }
        </ul>
      </section>
    }
  `,
})
export class LoanTimeline {
  protected readonly i18n = inject(I18nService);

  readonly loans = input.required<Loan[]>();
  readonly defects = input<DefectReport[]>([]);

  private readonly range = computed(() => {
    const end = today();
    const dates = [...this.loans().map((loan) => loan.loanDate), ...this.defects().map((report) => report.reportedOn)];
    const start = dates.length === 0 ? end : dates.reduce((earliest, date) => (date < earliest ? date : earliest));
    // A few days of air on the left, and at least two weeks, so short histories do not fill the whole width.
    const from = Math.min(day(start) - 2, day(end) - 14);
    return { from, span: day(end) + 1 - from };
  });

  /** Each group keeps its colour, in the order the groups first borrowed the drone. */
  private readonly colors = computed(() => {
    const map = new Map<string, number>();
    [...this.loans()]
      .sort((a, b) => a.loanDate.localeCompare(b.loanDate))
      .forEach((loan) => {
        if (!map.has(loan.studentGroupName)) {
          map.set(loan.studentGroupName, map.size % COLORS);
        }
      });
    return map;
  });

  protected readonly bars = computed<Bar[]>(() => {
    const { from, span } = this.range();
    const end = today();
    return this.loans().map((loan) => {
      const until = loan.returnDate ?? end;
      const left = ((day(loan.loanDate) - from) / span) * 100;
      const width = Math.max(((day(until) + 1 - day(loan.loanDate)) / span) * 100, 0.8);
      return {
        id: loan.id,
        left,
        width: Math.min(width, 100 - left),
        color: this.colors().get(loan.studentGroupName) ?? 0,
        active: loan.returnDate === null,
        title: `${loan.studentGroupName} · ${format(loan.loanDate)} – ${loan.returnDate ? format(loan.returnDate) : this.i18n.t('timeline.today')}`,
      };
    });
  });

  protected readonly dots = computed<Dot[]>(() => {
    const { from, span } = this.range();
    return this.defects().map((report) => ({
      id: report.id,
      left: ((day(report.reportedOn) + 0.5 - from) / span) * 100,
      open: report.repairedOn === null,
      title: `${format(report.reportedOn)} · ${report.description}${report.studentGroupName ? ' (' + report.studentGroupName + ')' : ''}`,
    }));
  });

  /** The first day of every month in the range, as long as there is room between the labels. */
  protected readonly ticks = computed(() => {
    const { from, span } = this.range();
    const names = MONTHS[this.i18n.language()];
    const first = new Date(from * DAY_MS);
    const ticks: { left: number; label: string }[] = [];
    for (let year = first.getUTCFullYear(), month = first.getUTCMonth() + 1; ; month++) {
      if (month > 11) {
        year++;
        month = 0;
      }
      const left = ((Date.UTC(year, month, 1) / DAY_MS - from) / span) * 100;
      if (left > 92) {
        break;
      }
      ticks.push({ left, label: names[month] });
    }
    // On a long history every second or third month is enough.
    const step = Math.ceil(ticks.length / 8);
    return ticks.filter((_, index) => index % step === 0);
  });

  protected readonly legend = computed(() =>
    [...this.colors().entries()].map(([name, color]) => ({ name, color })),
  );

  protected readonly summary = computed(() =>
    this.i18n.t('timeline.summary', { loans: '' + this.loans().length, defects: '' + this.defects().length }),
  );
}
