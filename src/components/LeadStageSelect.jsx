import { useState } from 'react';
import { LEAD_STAGES, leadStage, stageClass } from '../leads';

export default function LeadStageSelect({ lead, onUpdateLead }) {
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState(false);
  const stage = leadStage(lead);

  async function changeStage(event) {
    const nextStage = event.target.value;
    setError(false);
    setSaving(true);
    try {
      await onUpdateLead(lead.id, { status: nextStage });
    } catch (error) {
      console.error('Could not change lead stage', error);
      setError(true);
    } finally {
      setSaving(false);
    }
  }

  return (
    <div>
      <select className={'stage-select ' + stageClass(stage)} aria-label={'Stage for ' + (lead.name || 'unnamed lead')}
        value={stage} disabled={saving} onChange={changeStage}>
        {!LEAD_STAGES.includes(stage) && <option value={stage}>{stage}</option>}
        {LEAD_STAGES.map(option => <option key={option} value={option}>{option}</option>)}
      </select>
      {error && <small className="field-error" role="alert">Stage change failed. Please try again.</small>}
    </div>
  );
}
