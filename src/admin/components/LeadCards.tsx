import { useEffect, useState } from 'react';
import { Save } from 'lucide-react';
import {
  formatDate,
  inputClass,
  labelClass,
  leadStatuses,
  primaryButtonClass,
  type AdminLabels,
  type Lang,
} from '../labels';
import type { BookingLead, LeadStatus, ServiceLead } from '../types';

export function Empty({ text }: { text: string }) {
  return <p className="rounded-lg bg-surface p-6 text-center text-text-muted shadow-subtle">{text}</p>;
}

export function LeadPreview({ title, items, lang, empty }: { title: string; items: Array<BookingLead | ServiceLead>; lang: Lang; empty: string }) {
  return (
    <article className="rounded-lg border border-border bg-surface p-5 shadow-subtle">
      <h2 className="mb-4 font-bold">{title}</h2>
      {items.length === 0 ? (
        <p className="text-sm text-text-muted">{empty}</p>
      ) : (
        <ul className="divide-y divide-border">
          {items.map((item) => (
            <li key={item.id} className="flex items-center justify-between gap-3 py-3 text-sm">
              <div>
                <p className="font-bold">{item.fullName}</p>
                <p className="text-xs text-text-muted" dir="ltr">{item.reference}</p>
              </div>
              <div className="text-end">
                <span className="rounded border border-border bg-bg px-2 py-1 text-[11px] font-semibold text-text-muted">{item.status}</span>
                <p className="mt-1 text-[11px] text-text-muted">{formatDate(item.createdAt, lang)}</p>
              </div>
            </li>
          ))}
        </ul>
      )}
    </article>
  );
}

export function LeadControls({
  status,
  notes,
  labels: t,
  onSave,
}: {
  status: LeadStatus;
  notes: string | null;
  labels: AdminLabels;
  onSave: (status: LeadStatus, notes: string | null) => Promise<void>;
}) {
  const [nextStatus, setNextStatus] = useState(status);
  const [nextNotes, setNextNotes] = useState(notes ?? '');
  const [saving, setSaving] = useState(false);
  useEffect(() => setNextStatus(status), [status]);
  useEffect(() => setNextNotes(notes ?? ''), [notes]);

  return (
    <div className="grid gap-3 border-t border-border pt-4 md:grid-cols-[180px_1fr_auto] md:items-end">
      <div>
        <label className={labelClass}>{t.status}</label>
        <select className={inputClass} value={nextStatus} onChange={(event) => setNextStatus(event.target.value as LeadStatus)}>
          {leadStatuses.map((item) => <option key={item} value={item}>{item}</option>)}
        </select>
      </div>
      <div>
        <label className={labelClass}>{t.notes}</label>
        <input className={inputClass} value={nextNotes} onChange={(event) => setNextNotes(event.target.value)} />
      </div>
      <button
        type="button"
        disabled={saving}
        onClick={async () => {
          setSaving(true);
          try {
            await onSave(nextStatus, nextNotes.trim() || null);
          } finally {
            setSaving(false);
          }
        }}
        className={primaryButtonClass}
      >
        <Save className="h-4 w-4" /> {t.save}
      </button>
    </div>
  );
}

export function BookingCard({ lead, lang, labels: t, onSave }: { lead: BookingLead; lang: Lang; labels: AdminLabels; onSave: (status: LeadStatus, notes: string | null) => Promise<void> }) {
  return (
    <article className="space-y-4 rounded-lg border border-border bg-surface p-5 shadow-subtle">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <h3 className="font-bold">{lang === 'ar' ? lead.carNameAr : lead.carNameEn}</h3>
          <p className="text-xs text-text-muted" dir="ltr">{lead.reference} · {formatDate(lead.createdAt, lang)}</p>
        </div>
        <span className="rounded border border-border bg-bg px-2 py-1 text-[11px] font-semibold text-text-muted">{lead.status}</span>
      </div>
      <dl className="grid gap-3 text-sm sm:grid-cols-2 lg:grid-cols-4">
        <div><dt className="text-xs font-bold text-text-muted">{t.customer}</dt><dd>{lead.fullName}</dd></div>
        <div><dt className="text-xs font-bold text-text-muted">{t.phone}</dt><dd dir="ltr"><a className="font-bold text-accent" href={`tel:${lead.phone}`}>{lead.phone}</a></dd></div>
        <div><dt className="text-xs font-bold text-text-muted">{t.branch}</dt><dd>{lead.pickupLocation}</dd></div>
        <div><dt className="text-xs font-bold text-text-muted">{t.date}</dt><dd>{lead.startDate ?? '—'}{lead.endDate ? ` → ${lead.endDate}` : ''}</dd></div>
      </dl>
      {lead.notes && <p className="rounded-lg bg-bg px-3 py-2 text-sm text-text-muted">{lead.notes}</p>}
      <LeadControls status={lead.status} notes={lead.adminNotes} labels={t} onSave={onSave} />
    </article>
  );
}

export function ServiceCard({ lead, lang, labels: t, onSave }: { lead: ServiceLead; lang: Lang; labels: AdminLabels; onSave: (status: LeadStatus, notes: string | null) => Promise<void> }) {
  return (
    <article className="space-y-4 rounded-lg border border-border bg-surface p-5 shadow-subtle">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <h3 className="font-bold">{lead.actionType}</h3>
          <p className="text-xs text-text-muted" dir="ltr">{lead.reference} · {formatDate(lead.createdAt, lang)}</p>
        </div>
        <span className="rounded border border-border bg-bg px-2 py-1 text-[11px] font-semibold text-text-muted">{lead.status}</span>
      </div>
      <dl className="grid gap-3 text-sm sm:grid-cols-2 lg:grid-cols-4">
        <div><dt className="text-xs font-bold text-text-muted">{t.customer}</dt><dd>{lead.fullName}</dd></div>
        <div><dt className="text-xs font-bold text-text-muted">{t.phone}</dt><dd dir="ltr"><a className="font-bold text-accent" href={`tel:${lead.phone}`}>{lead.phone}</a></dd></div>
        <div><dt className="text-xs font-bold text-text-muted">{t.branch}</dt><dd>{lead.location}</dd></div>
        <div><dt className="text-xs font-bold text-text-muted">{t.date}</dt><dd>{lead.date ?? '—'}</dd></div>
      </dl>
      {lead.notes && <p className="rounded-lg bg-bg px-3 py-2 text-sm text-text-muted">{lead.notes}</p>}
      <LeadControls status={lead.status} notes={lead.adminNotes} labels={t} onSave={onSave} />
    </article>
  );
}

