import { useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, CalendarDays, CheckCircle2, UserPlus, Users } from 'lucide-react';
import LeadDetailsModal from '../components/LeadDetailsModal';
import { LEAD_STAGES, formatVisitDate, leadCreatedAt, leadStage, stageClass, todayKey, visitDay, visitPeriod } from '../leads';
import './Dashboard.css';

export default function Dashboard({ leads, onUpdateLead }) {
  const [selectedId, setSelectedId] = useState(null);
  const today = todayKey();
  const stages = new Map(LEAD_STAGES.map(stage => [stage, 0]));
  const visits = [];
  let pastCount = 0;

  for (const lead of leads) {
    const stage = leadStage(lead);
    stages.set(stage, (stages.get(stage) || 0) + 1);
    const period = visitPeriod(lead, today);
    if (period === 'past') pastCount++;
    if (period === 'today' || period === 'upcoming') visits.push({ lead, day: visitDay(lead), period });
  }
  visits.sort((a, b) => a.day.localeCompare(b.day));
  const todayCount = visits.filter(visit => visit.period === 'today').length;
  const stats = [
    { title: 'Total leads', value: leads.length, icon: Users, url: '/leads' },
    { title: 'New leads', value: stages.get('New'), icon: UserPlus, url: '/leads?stage=New' },
    { title: 'Closed deals', value: stages.get('Closed'), icon: CheckCircle2, url: '/leads?stage=Closed' },
    { title: 'Visits today', value: todayCount, icon: CalendarDays, url: '/leads?visit=today' },
  ];
  const recentLeads = leads.filter(lead => leadCreatedAt(lead))
    .sort((a, b) => leadCreatedAt(b) - leadCreatedAt(a)).slice(0, 5);
  const selectedLead = leads.find(lead => lead.id === selectedId);

  return (
    <div className="page-container">
      <header className="page-header">
        <div>
          <h1 className="page-title">Dashboard</h1>
          <p className="page-description">An overview of your leads and property visits.</p>
        </div>
      </header>
      <div className="stats-grid">
        {stats.map(({ title, value, icon: Icon, url }) => (
          <Link to={url} key={title} className="stat-card glass-panel">
            <span className="stat-title"><Icon size={16} aria-hidden="true" />{title}</span>
            <strong className="stat-value">{value}</strong>
          </Link>
        ))}
      </div>
      <div className="dashboard-content">
        <section className="dashboard-panel glass-panel">
          <div className="section-heading">
            <h2>Pipeline overview</h2>
            <Link className="text-link" to="/pipeline">Open pipeline <ArrowRight size={14} aria-hidden="true" /></Link>
          </div>
          {Array.from(stages, ([stage, count]) => (
            <Link className="stage-summary" key={stage} to={'/leads?stage=' + encodeURIComponent(stage)}>
              <span>{stage}</span><strong>{count}</strong>
              <progress aria-label={stage + ' leads'} max={leads.length || 1} value={count} />
            </Link>
          ))}
        </section>
        <section className="dashboard-panel glass-panel">
          <div className="section-heading">
            <h2>Next visits</h2>
            <Link className="text-link" to="/leads?visit=upcoming">Upcoming <ArrowRight size={14} aria-hidden="true" /></Link>
          </div>
          {visits.slice(0, 5).map(({ lead, day, period }) => (
            <button type="button" key={lead.id} className="dashboard-row" onClick={() => setSelectedId(lead.id)}>
              <span>{lead.name || 'Unnamed lead'}<small>{lead.assignedTo || 'Unassigned'}</small></span>
              <span className="visit-label">{period === 'today' ? 'Today' : formatVisitDate(day)}</span>
            </button>
          ))}
          {!visits.length && <p className="muted">No visits scheduled for today or later.</p>}
          {pastCount > 0 && <Link className="text-link past-visits" to="/leads?visit=past">{pastCount} past {pastCount === 1 ? 'visit' : 'visits'} on open leads <ArrowRight size={14} aria-hidden="true" /></Link>}
        </section>
        <section className="dashboard-panel dashboard-recent glass-panel">
          <div className="section-heading">
            <h2>Recently added leads</h2>
            <Link className="text-link" to="/leads">All leads <ArrowRight size={14} aria-hidden="true" /></Link>
          </div>
          {recentLeads.map(lead => (
            <button type="button" key={lead.id} className="dashboard-row" onClick={() => setSelectedId(lead.id)}>
              <span>{lead.name || 'Unnamed lead'}<small>{lead.email || lead.phone}</small></span>
              <span className={'status-badge ' + stageClass(leadStage(lead))}>{leadStage(lead)}</span>
            </button>
          ))}
          {!recentLeads.length && <p className="muted">No leads with a recorded creation date yet.</p>}
        </section>
      </div>
      {selectedLead && <LeadDetailsModal key={selectedLead.id} lead={selectedLead}
        onClose={() => setSelectedId(null)} onUpdateLead={onUpdateLead} />}
    </div>
  );
}
