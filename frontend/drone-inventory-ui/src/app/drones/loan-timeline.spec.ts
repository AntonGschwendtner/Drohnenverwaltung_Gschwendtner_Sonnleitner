import { ComponentFixture, TestBed } from '@angular/core/testing';
import { DefectReport, Loan } from '../api.service';
import { ConfirmDialog } from '../shared/confirm-dialog';
import { LoanTimeline } from './loan-timeline';

/** The timeline of a drone (REQ-051) and the red question for what cannot be undone (REQ-050). */
describe('LoanTimeline', () => {
  const loan: Loan = {
    id: 1,
    droneId: 7,
    droneName: 'TELLO-07',
    studentGroupId: 3,
    studentGroupName: 'Group 3',
    batteries: 2,
    propellers: 4,
    loanDate: '2026-08-10',
    returnDate: '2026-08-12',
    status: 'Returned',
  };
  const report: DefectReport = {
    id: 1,
    droneId: 7,
    droneName: 'TELLO-07',
    studentGroupId: 4,
    studentGroupName: 'Group 4',
    description: 'Motor 3',
    reportedOn: '2026-08-20',
    repairedOn: null,
  };

  function show(loans: Loan[], defects: DefectReport[] = []): ComponentFixture<LoanTimeline> {
    const fixture = TestBed.createComponent(LoanTimeline);
    fixture.componentRef.setInput('loans', loans);
    fixture.componentRef.setInput('defects', defects);
    fixture.detectChanges();
    return fixture;
  }

  it('draws a bar per loan in the colour of its group and a mark per damage report', () => {
    const fixture = show(
      [loan, { ...loan, id: 2, studentGroupName: 'Group 4', loanDate: '2026-08-15', returnDate: null, status: 'Active' }],
      [report],
    );
    const element = fixture.nativeElement as HTMLElement;
    const bars = Array.from(element.querySelectorAll<HTMLElement>('.timeline-bar'));

    expect(bars).toHaveLength(2);
    expect(bars[0].className).toContain('tl-color-0');
    expect(bars[1].className).toContain('tl-color-1');
    expect(bars[1].classList).toContain('active');
    expect(bars[0].title).toBe('Group 3 · 10.08.2026 – 12.08.2026');
    expect(parseFloat(bars[0].style.left)).toBeLessThan(parseFloat(bars[1].style.left));

    const mark = element.querySelector<HTMLElement>('.timeline-defect');
    expect(mark?.classList).toContain('open');
    expect(mark?.title).toBe('20.08.2026 · Motor 3 (Group 4)');

    const legend = Array.from(element.querySelectorAll('.timeline-legend li')).map((item) => item.textContent?.trim());
    expect(legend).toEqual(['Group 3', 'Group 4', 'Damage reported']);
    expect(element.querySelector('[role="img"]')?.getAttribute('aria-label')).toContain('2 loans and 1 damage reports');
  });

  it('shows nothing for a drone without loans and damage', () => {
    const fixture = show([]);

    expect((fixture.nativeElement as HTMLElement).querySelector('.timeline')).toBeNull();
  });

  it('marks a dangerous question red', () => {
    const fixture = TestBed.createComponent(ConfirmDialog);
    fixture.componentRef.setInput('heading', 'Delete for good?');
    fixture.componentRef.setInput('text', 'This cannot be undone.');
    fixture.componentRef.setInput('confirmLabel', 'Delete');
    fixture.componentRef.setInput('cancelLabel', 'Cancel');
    fixture.componentRef.setInput('tone', 'danger');
    fixture.detectChanges();

    expect((fixture.nativeElement as HTMLElement).querySelector('[role="alertdialog"]')?.classList).toContain('dialog-danger');
  });
});
