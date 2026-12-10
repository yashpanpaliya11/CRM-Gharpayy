import { format, isValid, parseISO } from 'date-fns';

export const LEAD_STAGES = ['New', 'Contacted', 'Interested', 'Visit Scheduled', 'Closed'];

export function leadStage(lead) {
  return lead.status || 'New';
}

export function stageClass(stage) {
  return 'status-' + stage.toLowerCase().replaceAll(' ', '-');
}

export function matchesLead(lead, query) {
  const term = query.trim().toLowerCase();
  return !term || [lead.name, lead.email, lead.phone, leadStage(lead), lead.assignedTo]
    .some(value => String(value ?? '').toLowerCase().includes(term));
}

export function visitDay(lead) {
  const value = lead.visitDate;
  if (!value || typeof value !== 'string') return '';
  const date = parseISO(value);
  return isValid(date) ? format(date, 'yyyy-MM-dd') : '';
}

export function visitPeriod(lead, today) {
  const day = visitDay(lead);
  if (!day || leadStage(lead) === 'Closed') return '';
  if (day < today) return 'past';
  return day === today ? 'today' : 'upcoming';
}

export function formatVisitDate(day) {
  return day ? format(parseISO(day), 'd MMM yyyy') : '—';
}

export function todayKey() {
  return format(new Date(), 'yyyy-MM-dd');
}

export function eventDate(value) {
  if (typeof value?.toDate === 'function') return value.toDate();
  if (typeof value?.seconds === 'number') return new Date(value.seconds * 1000);
  return value ? new Date(value) : new Date(NaN);
}

export function leadCreatedAt(lead) {
  const created = lead.createdAt || lead.timeline?.find(event => event.action === 'Lead Created')?.time;
  return eventDate(created).getTime() || 0;
}
