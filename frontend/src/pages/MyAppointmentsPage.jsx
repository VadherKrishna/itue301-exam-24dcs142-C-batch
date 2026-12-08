import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { apiFetch } from '../api';
import AppointmentCard from '../components/AppointmentCard';

export default function MyAppointmentsPage() {
  const { token, logout } = useAuth();
  const navigate = useNavigate();
  const [appointments, setAppointments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [statusFilter, setStatusFilter] = useState('All');
  const [typeFilter, setTypeFilter] = useState('All');

  useEffect(() => {
    apiFetch('/appointments/my', { token })
      .then((res) => setAppointments(res.data))
      .catch((err) => {
        if (err.status === 401) {
          logout();
          navigate('/');
        } else {
          setError('Unable to load your appointments. Please try again.');
        }
      })
      .finally(() => setLoading(false));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const handleCancel = async (appointmentNo) => {
    const target = appointments.find((a) => a.appointmentNo === appointmentNo);
    try {
      const res = await apiFetch(`/appointments/${target._id}/cancel`, { token, method: 'PATCH' });
      // update only that item from the response, no re-fetch
      setAppointments((prev) => prev.map((a) => (a._id === target._id ? res.data : a)));
    } catch (err) {
      if (err.status === 401) { logout(); navigate('/'); }
      else alert(err.message);
    }
  };

  const filtered = appointments.filter(
    (a) =>
      (statusFilter === 'All' || a.status === statusFilter) &&
      (typeFilter === 'All' || a.visitType === typeFilter)
  );

  if (loading) return <p style={{ padding: 24 }}>Loading your appointments...</p>;
  if (error) return <p style={{ padding: 24, color: 'red' }}>{error}</p>;

  return (
    <div style={{ maxWidth: 600, margin: '30px auto' }}>
      <h2>My Appointments</h2>
      <div style={{ display: 'flex', gap: 12 }}>
        <select value={statusFilter} onChange={(e) => setStatusFilter(e.target.value)}>
          {['All', 'booked', 'checked-in', 'in-consultation', 'completed', 'cancelled'].map((s) => (
            <option key={s} value={s}>{s}</option>
          ))}
        </select>
        <select value={typeFilter} onChange={(e) => setTypeFilter(e.target.value)}>
          {['All', 'in-person', 'video'].map((t) => (
            <option key={t} value={t}>{t}</option>
          ))}
        </select>
      </div>
      {filtered.length === 0 && <p>No appointments found.</p>}
      {filtered.map((a) => (
        <AppointmentCard
          key={a._id}
          appointmentNo={a.appointmentNo}
          doctorName={a.doctorId?.name}
          date={a.date}
          timeSlot={a.timeSlot}
          visitType={a.visitType}
          status={a.status}
          fee={a.fee}
          onCancel={handleCancel}
        />
      ))}
    </div>
  );
}