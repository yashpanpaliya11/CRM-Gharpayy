import { useState } from 'react';
import { Search } from 'lucide-react';
import LeadDetailsModal from '../components/LeadDetailsModal';
import LeadStageSelect from '../components/LeadStageSelect';
import { LEAD_STAGES, formatVisitDate, leadStage, matchesLead, visitDay } from '../leads';
import './Pipeline.css';

export default function Pipeline({ leads, onUpdateLead }) {
  const [selectedId, setSelectedId] = useState(null);
  const [query, setQuery] = useState('');
  const columns = new Map(LEAD_STAGES.map(stage => [stage, []]));
  for (const lead of leads) {
    if (!matchesLead(lead, query)) continue;
    const stage = leadStage(lead);
    if (!columns.has(stage)) columns.set(stage, []);
    columns.get(stage).push(lead);
  }
  const selectedLead = leads.find(lead => lead.id === selectedId);

  return (
    <div className="page-container">
      <header className="page-header pipeline-header">
        <div>
          <h1 className="page-title">Pipeline</h1>
          <p className="page-description">Track leads as they move through each stage.</p>
        </div>
        <label className="search-field pipeline-search">
          <Search size={17} aria-hidden="true" />
          <input type="search" className="form-input" aria-label="Search pipeline leads" placeholder="Search leads…" value={query}
            onChange={event => setQuery(event.target.value)} />
        </label>
      </header>

      <div className="kanban-board" role="region" aria-label="Sales pipeline stages" tabIndex={0}>
        {Array.from(columns, ([stage, columnLeads]) => (
          <section key={stage} className="kanban-column" aria-label={stage}>
            <div className="column-header"><h2>{stage}</h2><span className="lead-count">{columnLeads.length}</span></div>
            {columnLeads.map(lead => (
              <article key={lead.id} className="kanban-card glass-panel">
                <button type="button" className="lead-name-button" onClick={() => setSelectedId(lead.id)}>{lead.name || 'Unnamed lead'}</button>
                <div className="muted">{lead.email || lead.phone || 'No contact details'}</div>
                <div className="card-meta">
                  <span>{lead.assignedTo || 'Unassigned'}</span>
                  {visitDay(lead) && <span>{formatVisitDate(visitDay(lead))}</span>}
                </div>
                <LeadStageSelect lead={lead} onUpdateLead={onUpdateLead} />
              </article>
            ))}
            {!columnLeads.length && <p className="empty-column muted">No leads</p>}
          </section>
        ))}
      </div>

      {selectedLead && <LeadDetailsModal key={selectedLead.id} lead={selectedLead}
        onClose={() => setSelectedId(null)} onUpdateLead={onUpdateLead} />}
    </div>
  );
}
