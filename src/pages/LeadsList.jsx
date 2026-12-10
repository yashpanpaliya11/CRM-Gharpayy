import { useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { Search } from 'lucide-react';
import LeadDetailsModal from '../components/LeadDetailsModal';
import LeadStageSelect from '../components/LeadStageSelect';
import { LEAD_STAGES, formatVisitDate, leadCreatedAt, leadStage, matchesLead, todayKey, visitDay, visitPeriod } from '../leads';
import './LeadsList.css';

export default function LeadsList({ leads, onUpdateLead, onDeleteLead }) {
  const [selectedId, setSelectedId] = useState(null);
  const [params, setParams] = useSearchParams();
  const query = params.get('q') || '';
  const stage = params.get('stage') || '';
  const visit = params.get('visit') || '';
  const today = todayKey();
  const stages = new Set([...LEAD_STAGES, ...leads.map(leadStage)]);
  if (stage) stages.add(stage);

  const visibleLeads = leads.filter(lead => {
    if (!matchesLead(lead, query) || (stage && leadStage(lead) !== stage)) return false;
    const period = visitPeriod(lead, today);
    return !visit || period === visit || (visit === 'upcoming' && period === 'today');
  });
  visibleLeads.sort((a, b) => visit
    ? visitDay(a).localeCompare(visitDay(b))
    : leadCreatedAt(b) - leadCreatedAt(a));

  const selectedLead = leads.find(lead => lead.id === selectedId);

  function updateFilter(name, value) {
    const next = new URLSearchParams(params);
    if (value) next.set(name, value);
    else next.delete(name);
    setParams(next, { replace: true });
  }

  return (
    <div className="page-container">
      <header className="page-header">
        <div>
          <h1 className="page-title">All Leads</h1>
          <p className="page-description">Find leads, update stages and manage follow-ups.</p>
        </div>
      </header>

      <div className="glass-panel">
        <div className="lead-toolbar">
          <label className="search-field">
            <Search size={17} aria-hidden="true" />
            <input type="search" className="form-input" aria-label="Search leads" placeholder="Search leads…" value={query}
              onChange={event => updateFilter('q', event.target.value)} />
          </label>
          <select className="form-input filter-control" aria-label="Filter by stage" value={stage}
            onChange={event => updateFilter('stage', event.target.value)}>
            <option value="">All stages</option>
            {Array.from(stages, option => <option key={option} value={option}>{option}</option>)}
          </select>
          <select className="form-input filter-control" aria-label="Filter by visit date" value={visit}
            onChange={event => updateFilter('visit', event.target.value)}>
            <option value="">All visits</option>
            <option value="today">Today</option>
            <option value="upcoming">Today and upcoming</option>
            <option value="past">Past visits on open leads</option>
          </select>
          {(query || stage || visit) && <button type="button" className="btn btn-secondary" onClick={() => setParams({}, { replace: true })}>Clear filters</button>}
          <span className="lead-result-count muted" role="status">{visibleLeads.length} {visibleLeads.length === 1 ? 'lead' : 'leads'}</span>
        </div>

        {visibleLeads.length ? (
          <div className="table-container" role="region" aria-label="Lead results" tabIndex={0}>
            <table className="leads-table">
              <thead><tr><th scope="col">Name</th><th scope="col">Phone</th><th scope="col">Stage</th><th scope="col">Assigned to</th><th scope="col">Visit date</th><th scope="col">Actions</th></tr></thead>
              <tbody>
                {visibleLeads.map(lead => (
                  <tr key={lead.id}>
                    <td><strong>{lead.name || 'Unnamed lead'}</strong>{lead.email && <small>{lead.email}</small>}</td>
                    <td>{lead.phone || '—'}</td>
                    <td><LeadStageSelect lead={lead} onUpdateLead={onUpdateLead} /></td>
                    <td>{lead.assignedTo || 'Unassigned'}</td>
                    <td>{formatVisitDate(visitDay(lead))}</td>
                    <td><div className="actions-cell">
                      <button type="button" className="btn btn-secondary" onClick={() => setSelectedId(lead.id)} aria-label={'Open ' + (lead.name || 'unnamed lead')}>Open</button>
                      <button type="button" className="btn btn-secondary delete-button" onClick={() => onDeleteLead(lead.id)} aria-label={'Delete ' + (lead.name || 'unnamed lead')}>Delete</button>
                    </div></td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ) : (
          <div className="empty-state">
            {leads.length ? 'No leads match your filters.' : <><p>No leads yet.</p><Link className="text-link" to="/add-lead">Add your first lead</Link></>}
          </div>
        )}
      </div>

      {selectedLead && <LeadDetailsModal key={selectedLead.id} lead={selectedLead}
        onClose={() => setSelectedId(null)} onUpdateLead={onUpdateLead} />}
    </div>
  );
}
