import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { LEAD_STAGES } from '../leads';
import './AddLead.css';

export default function AddLead({ onAddLead }) {
  const navigate = useNavigate();
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');

  async function handleSubmit(event) {
    event.preventDefault();
    const lead = Object.fromEntries(
      Array.from(new FormData(event.currentTarget), ([field, value]) => [field, value.trim()]),
    );
    if (!lead.name || !lead.phone) {
      setError('Enter a name and phone number.');
      return;
    }

    setSaving(true);
    setError('');
    try {
      await onAddLead(lead);
      navigate('/leads');
    } catch (error) {
      console.error('Could not add lead', error);
      setError('Couldn’t save the lead. Check your connection or permissions and try again.');
      setSaving(false);
    }
  }

  return (
    <div className="page-container add-lead-page">
      <header className="page-header">
        <div>
          <h1 className="page-title">Add Lead</h1>
          <p className="page-description">A name and phone number are required.</p>
        </div>
      </header>
      <form className="glass-panel lead-form" onSubmit={handleSubmit}>
        <fieldset disabled={saving}>
          <div className="split-row">
            <label className="form-label form-group">Full name
              <input className="form-input" name="name" autoComplete="name" required />
            </label>
            <label className="form-label form-group">Phone number
              <input className="form-input" type="tel" name="phone" autoComplete="tel" required />
            </label>
          </div>
          <div className="split-row">
            <label className="form-label form-group">Email
              <input className="form-input" type="email" name="email" autoComplete="email" />
            </label>
            <label className="form-label form-group">Stage
              <select className="form-input" name="status">
                {LEAD_STAGES.map(stage => <option key={stage} value={stage}>{stage}</option>)}
              </select>
            </label>
          </div>
          <div className="split-row">
            <label className="form-label form-group">Assigned to
              <input className="form-input" name="assignedTo" placeholder="Unassigned" />
            </label>
            <label className="form-label form-group">Visit date
              <input className="form-input" type="date" name="visitDate" />
            </label>
          </div>
          <label className="form-label form-group">Notes
            <textarea className="form-input" name="notes" rows={3} maxLength={2000} placeholder="Add follow-up details…" />
          </label>

          {error && <p className="error-alert" role="alert">{error}</p>}
          <div className="form-actions">
            {!saving && <Link to="/leads" className="btn btn-secondary">Cancel</Link>}
            <button type="submit" className="btn btn-primary">{saving ? 'Saving…' : 'Save lead'}</button>
          </div>
        </fieldset>
      </form>
    </div>
  );
}
