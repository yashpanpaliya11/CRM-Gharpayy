import { useEffect, useRef, useState } from 'react';
import { X } from 'lucide-react';
import { eventDate, leadStage, stageClass, visitDay } from '../leads';
import './LeadDetailsModal.css';

export default function LeadDetailsModal({ lead, onClose, onUpdateLead }) {
  const dialog = useRef(null);
  const [initial] = useState(() => ({
    assignedTo: lead.assignedTo ?? '',
    visitDate: visitDay(lead),
    notes: lead.notes ?? '',
  }));
  const [saving, setSaving] = useState(false);
  const [feedback, setFeedback] = useState('');

  useEffect(() => {
    const element = dialog.current;
    element.showModal();
    return () => element.close();
  }, []);

  async function handleSubmit(event) {
    event.preventDefault();
    const data = new FormData(event.currentTarget);
    const updates = Object.fromEntries(
      Object.entries(initial)
        .map(([field, original]) => [field, data.get(field).trim(), original])
        .filter(([, value, original]) => value !== original)
        .map(([field, value]) => [field, value]),
    );

    if (!Object.keys(updates).length) {
      onClose();
      return;
    }

    setSaving(true);
    setFeedback('');
    try {
      await onUpdateLead(lead.id, updates);
      onClose();
    } catch (error) {
      console.error('Could not update lead', error);
      setFeedback('Couldn’t save changes. Please try again.');
      setSaving(false);
    }
  }

  const timeline = (lead.timeline || [])
    .map(event => ({ ...event, date: eventDate(event.time) }))
    .sort((a, b) => (b.date.getTime() || 0) - (a.date.getTime() || 0));
  const status = leadStage(lead);

  return (
    <dialog ref={dialog} className="lead-dialog" aria-labelledby="lead-dialog-title" onCancel={event => {
      event.preventDefault();
      if (!saving) onClose();
    }}>
      <header className="modal-header">
        <div>
          <h2 id="lead-dialog-title">{lead.name || 'Unnamed lead'}</h2>
          <span className={'status-badge ' + stageClass(status)}>{status}</span>
        </div>
        <button type="button" className="btn btn-secondary icon-button" aria-label="Close lead details" onClick={onClose} disabled={saving}>
          <X size={19} aria-hidden="true" />
        </button>
      </header>

      <div className="modal-body">
        <dl className="contact-details">
          <div><dt>Phone</dt><dd>{lead.phone || '—'}</dd></div>
          <div><dt>Email</dt><dd>{lead.email || '—'}</dd></div>
        </dl>

        <form onSubmit={handleSubmit}>
          <fieldset className="lead-edit-fields" disabled={saving}>
            <div className="split-row">
              <label className="form-group form-label">Assigned to
                <input name="assignedTo" className="form-input" defaultValue={initial.assignedTo} placeholder="Unassigned" />
              </label>
              <label className="form-group form-label">Visit date
                <input name="visitDate" type="date" className="form-input" defaultValue={initial.visitDate} />
              </label>
            </div>
            <label className="form-group form-label">Notes
              <textarea name="notes" className="form-input" defaultValue={initial.notes} rows={3} maxLength={2000} placeholder="Add follow-up details…" />
            </label>
            {feedback && <p className="error-alert" role="alert">{feedback}</p>}
            <button type="submit" className="btn btn-primary">{saving ? 'Saving…' : 'Save changes'}</button>
          </fieldset>
        </form>

        <section className="activity-timeline-section" aria-labelledby="lead-activity">
          <h3 id="lead-activity">Activity</h3>
          {timeline.length ? (
            <ol className="timeline-list">
              {timeline.map((event, index) => (
                <li key={index}>
                  <span>{event.action}</span>
                  <small>{Number.isNaN(event.date.getTime()) ? 'Unknown date' : event.date.toLocaleString()}</small>
                </li>
              ))}
            </ol>
          ) : <p className="muted">No activity yet.</p>}
        </section>
      </div>
    </dialog>
  );
}
