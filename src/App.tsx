import { useState, useEffect } from 'react';
import type { WorkSession, Payment } from './types';
import { calculateHours, calculateEarnings, getReceivedThisMonth, getReceivedLastMonth, parseLocalDate } from './calculaHoras';
import { addSession, getSessions, cleanOldRecords, deleteSession, addPayment, getPayments, deletePayment } from './services/db';
import './App.css';

function App() {
  const [sessions, setSessions] = useState<WorkSession[]>([]);
  const [payments, setPayments] = useState<Payment[]>([]);
  const [loading, setLoading] = useState(true);

  // Estados dos formulários
  const [entryDate, setEntryDate] = useState('');
  const [exitDate, setExitDate] = useState('');
  const [paymentDate, setPaymentDate] = useState(new Date().toISOString().split('T')[0]);
  const [paymentAmount, setPaymentAmount] = useState('');

  // Filtros de período
  const [filterStart, setFilterStart] = useState('');
  const [filterEnd, setFilterEnd] = useState('');

  const loadData = async () => {
    await cleanOldRecords(); 
    const loadedSessions = await getSessions();
    const loadedPayments = await getPayments();
    
    setSessions(loadedSessions.sort((a, b) => new Date(b.entryDate).getTime() - new Date(a.entryDate).getTime()));
    setPayments(loadedPayments.sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime()));
    
    setLoading(false);
  };

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect
    loadData();
  }, []);

  const handleAddSession = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!entryDate || !exitDate) return alert('Preencha entrada e saída!');

    const hours = calculateHours(entryDate, exitDate);
    if (hours <= 0) return alert('A data de saída deve ser maior que a de entrada.');

    const newSession: Omit<WorkSession, 'id'> = {
      entryDate,
      exitDate,
      hoursWorked: hours,
      totalEarned: calculateEarnings(hours),
    };

    await addSession(newSession);
    setEntryDate('');
    setExitDate('');
    loadData();
  };

  const handleAddPayment = async (e: React.FormEvent) => {
    e.preventDefault();
    const amount = parseFloat(paymentAmount.replace(',', '.'));
    
    if (!paymentDate || isNaN(amount) || amount <= 0) return alert('Insira uma data e um valor válido!');

    await addPayment({ date: paymentDate, amount });
    setPaymentAmount('');
    loadData();
  };

  // Cálculos do Dashboard Global
  const totalEarnedAllTime = sessions.reduce((acc, curr) => acc + curr.totalEarned, 0);
  const totalReceivedAllTime = payments.reduce((acc, curr) => acc + curr.amount, 0);
  const totalPending = totalEarnedAllTime - totalReceivedAllTime;

  const receivedThisMonth = getReceivedThisMonth(payments);
  const receivedLastMonth = getReceivedLastMonth(payments);

  // Filtros apenas para visualização da lista de turnos
  const filteredSessions = sessions.filter(s => {
    if (!filterStart && !filterEnd) return true;
    const sessionDate = new Date(s.entryDate).getTime();
    const start = filterStart ? new Date(filterStart).getTime() : 0;
    const end = filterEnd ? new Date(filterEnd).getTime() : Infinity;
    return sessionDate >= start && sessionDate <= end;
  });

  if (loading) return <div className="loading">Carregando seus dados...</div>;

  return (
    <div className="container">
      <header>
        <h1>Controle de Horas</h1>
        <p>Retenção de dados: 100 dias | R$ 18/hora</p>
      </header>

      <div className="dashboard">
        <div className="card pending">
          <h3>Falta Receber</h3>
          <p>R$ {totalPending.toFixed(2)}</p>
        </div>
        <div className="card current-month">
          <h3>Recebido Mês Atual</h3>
          <p>R$ {receivedThisMonth.toFixed(2)}</p>
        </div>
        <div className="card last-month">
          <h3>Recebido Mês Passado</h3>
          <p>R$ {receivedLastMonth.toFixed(2)}</p>
        </div>
      </div>

      <div className="forms-container" style={{ display: 'flex', gap: '16px', flexWrap: 'wrap' }}>
        <section className="form-section" style={{ flex: '1 1 300px' }}>
          <h2>Registrar Turno</h2>
          <form onSubmit={handleAddSession}>
            <div className="input-group">
              <label>Entrada:</label>
              <input type="datetime-local" value={entryDate} onChange={(e) => setEntryDate(e.target.value)} required />
            </div>
            <div className="input-group">
              <label>Saída:</label>
              <input type="datetime-local" value={exitDate} onChange={(e) => setExitDate(e.target.value)} required />
            </div>
            <button type="submit" className="btn-primary">Salvar Turno</button>
          </form>
        </section>

        <section className="form-section" style={{ flex: '1 1 300px' }}>
          <h2>Registrar Recebimento</h2>
          <form onSubmit={handleAddPayment}>
            <div className="input-group">
              <label>Data do Pagamento:</label>
              <input type="date" value={paymentDate} onChange={(e) => setPaymentDate(e.target.value)} required />
            </div>
            <div className="input-group">
              <label>Valor Recebido (R$):</label>
              <input type="number" step="0.01" value={paymentAmount} onChange={(e) => setPaymentAmount(e.target.value)} placeholder="Ex: 150.50" required />
            </div>
            <button type="submit" className="btn-success">Salvar Recebimento</button>
          </form>
        </section>
      </div>

      <section className="list-section">
        <div className="filter-header">
          <h2>Seus Turnos</h2>
          <div className="filters">
             <input type="date" value={filterStart} onChange={(e) => setFilterStart(e.target.value)} />
             <span>até</span>
             <input type="date" value={filterEnd} onChange={(e) => setFilterEnd(e.target.value)} />
          </div>
        </div>

        <div className="sessions-list">
          {filteredSessions.map((session) => (
            <div key={session.id} className="session-card">
              <div className="session-info">
                <strong>Data: {new Date(session.entryDate).toLocaleDateString()}</strong>
                <p>Horário: {new Date(session.entryDate).toLocaleTimeString([], {hour: '2-digit', minute:'2-digit'})} às {new Date(session.exitDate).toLocaleTimeString([], {hour: '2-digit', minute:'2-digit'})}</p>
                <p>Horas trabalhadas: {session.hoursWorked.toFixed(2)}h</p>
                <p>Valor gerado: R$ {session.totalEarned.toFixed(2)}</p>
              </div>
              <div className="session-actions">
                <button onClick={() => { if(window.confirm('Excluir este turno?')) { deleteSession(session.id!).then(loadData) } }} className="btn-danger">
                  Excluir Turno
                </button>
              </div>
            </div>
          ))}
          {filteredSessions.length === 0 && <p>Nenhum turno encontrado no período.</p>}
        </div>
      </section>

      <section className="list-section">
        <h2>Histórico de Recebimentos</h2>
        <div className="sessions-list">
          {payments.map((payment) => (
            <div key={payment.id} className="session-card paid" style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' }}>
              <div className="session-info">
                <strong>{parseLocalDate(payment.date).toLocaleDateString()}</strong>
                <p className="received-info">R$ {payment.amount.toFixed(2)}</p>
              </div>
              <button onClick={() => { if(window.confirm('Excluir este pagamento? O valor voltará para "Falta Receber".')) { deletePayment(payment.id!).then(loadData) } }} className="btn-danger" style={{ width: 'auto' }}>
                Excluir
              </button>
            </div>
          ))}
          {payments.length === 0 && <p>Nenhum pagamento registrado ainda.</p>}
        </div>
      </section>
    </div>
  );
}

export default App;