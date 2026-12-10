import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { useState, useEffect } from 'react';
import { collection, onSnapshot, addDoc, doc, updateDoc, deleteDoc, arrayUnion } from 'firebase/firestore';
import Layout from './components/Layout';
import Dashboard from './pages/Dashboard';
import LeadsList from './pages/LeadsList';
import AddLead from './pages/AddLead';
import Pipeline from './pages/Pipeline';
import Login from './pages/Login';
import Signup from './pages/Signup';
import { AuthProvider, useAuth } from './context/AuthContext';
import { db } from './firebase';
import { formatVisitDate, visitDay } from './leads';

function Crm() {
  const [leads, setLeads] = useState([]);
  const [loadState, setLoadState] = useState('loading');
  const [retryCount, setRetryCount] = useState(0);
  const [feedback, setFeedback] = useState('');

  useEffect(() => {
    return onSnapshot(collection(db, 'leads'), snapshot => {
      setLeads(snapshot.docs.map(record => ({ ...record.data(), id: record.id })));
      setLoadState('ready');
    }, error => {
      console.error('Could not load leads', error);
      setLoadState('error');
    });
  }, [retryCount]);

  async function handleAddLead(newLead) {
    const createdAt = new Date().toISOString();
    await addDoc(collection(db, 'leads'), {
      ...newLead,
      createdAt,
      timeline: [{ action: 'Lead Created', time: createdAt }],
    });
  }

  async function handleUpdateLead(id, fields) {
    const actions = [];
    if ('status' in fields) actions.push('Status changed to ' + fields.status);
    if ('assignedTo' in fields) {
      actions.push(fields.assignedTo ? 'Assigned to ' + fields.assignedTo : 'Assignment removed');
    }
    if ('visitDate' in fields) {
      actions.push(fields.visitDate
        ? 'Visit scheduled for ' + formatVisitDate(visitDay(fields)) : 'Visit date cleared');
    }
    if ('notes' in fields) actions.push(fields.notes ? 'Notes updated' : 'Notes cleared');

    const time = new Date().toISOString();
    await updateDoc(doc(db, 'leads', id), {
      ...fields,
      timeline: arrayUnion(...actions.map(action => ({ action, time }))),
    });
  }

  async function handleDeleteLead(id) {
    if (!window.confirm('Delete this lead? This action is permanent.')) return;
    setFeedback('');
    try {
      await deleteDoc(doc(db, 'leads', id));
    } catch (error) {
      console.error('Could not delete lead', error);
      setFeedback('Couldn’t delete the lead. Please try again.');
    }
  }

  return (
    <Layout>
      {feedback && <p className="error-alert" role="alert">{feedback}</p>}
      <Routes>
        <Route path="/add-lead" element={<AddLead onAddLead={handleAddLead} />} />
        {loadState === 'ready' ? (
          <>
            <Route path="/dashboard" element={<Dashboard leads={leads} onUpdateLead={handleUpdateLead} />} />
            <Route path="/leads" element={<LeadsList leads={leads} onUpdateLead={handleUpdateLead} onDeleteLead={handleDeleteLead} />} />
            <Route path="/pipeline" element={<Pipeline leads={leads} onUpdateLead={handleUpdateLead} />} />
            <Route path="*" element={<Navigate to="/dashboard" replace />} />
          </>
        ) : (
          <Route path="*" element={
            loadState === 'loading' ? <p className="empty-state" role="status">Loading leads…</p> : (
              <div className="empty-state glass-panel">
                <p role="alert">Couldn’t load leads. Check your connection or permissions.</p>
                <button className="btn btn-secondary" onClick={() => {
                  setLoadState('loading');
                  setRetryCount(count => count + 1);
                }}>Try again</button>
              </div>
            )
          } />
        )}
      </Routes>
    </Layout>
  );
}

function AppContent() {
  const { currentUser } = useAuth();
  return (
    <Routes>
      <Route path="/login" element={currentUser ? <Navigate to="/dashboard" replace /> : <Login />} />
      <Route path="/signup" element={currentUser ? <Navigate to="/dashboard" replace /> : <Signup />} />
      <Route path="/*" element={currentUser ? <Crm key={currentUser.uid} /> : <Navigate to="/login" replace />} />
    </Routes>
  );
}

export default function App() {
  return (
    <AuthProvider>
      <BrowserRouter>
        <AppContent />
      </BrowserRouter>
    </AuthProvider>
  );
}
