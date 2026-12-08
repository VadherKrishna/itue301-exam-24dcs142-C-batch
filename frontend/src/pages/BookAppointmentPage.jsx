import { useEffect, useState } from 'react';
import { useAuth } from '../context/AuthContext';
import { apiFetch } from '../api';

const SLOTS = ['09:00','09:30','10:00','10:30','11:00','11:30','12:00','12:30'];

export default function BookAppointmentPage() {
  const { token } = useAuth();
  const [doctors, setDoctors] = useState([]);
  const [loading, setLoading] = useState(true);
  const [doctorId, setDoctorId] = useState('');
  const [date, setDate] = useState('');
  const [timeSlot, setTimeSlot] = useState(SLOTS[0]);
  const [visitType, setVisitType] = useState('in-person');
  const [result, setResult] = useState(null); // { ok, text }

  useEffect(() => {
    apiFetch('/doctors')
      .then((res) => setDoctors(res.data))
      .catch(() => setResult({ ok: false, text: 'Unable to load doctors.' }))
      .finally(() => setLoading(false));
  }, []);

  // derived during render, NOT stored in state
  const selectedDoctor = doctors.find((d) => d._id === doctorId);
  const payableFee = selectedDoctor
    ? visitType === 'video'
      ? Math.round(selectedDoctor.consultationFee * 0.8)
      : selectedDoctor.consultationFee
    : 0;

  const handleSubmit = async (e) => {
    e.preventDefault();
    setResult(null);
    try {
      const res = await apiFetch('/appointments', {
        token,
        method: 'POST',
        body: { doctorId, date, timeSlot, visitType }
      });
      setResult({ ok: true, text: `Booked successfully! Appointment No: ${res.data.appointmentNo}` });
    } catch (err) {
      setResult({ ok: false, text: err.message });
    }
  };

  if (loading) return <p style={{ padding: 24 }}>Loading doctors...</p>;

  return (
    <div style={{ maxWidth: 420, margin: '30px auto' }}>
      <h2>Book Appointment</h2>
      <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
        <label>Doctor
          <select value={doctorId} onChange={(e) => setDoctorId(e.target.value)} required>
            <option value="">-- Select doctor --</option>
            {doctors.map((d) => (
              <option key={d._id} value={d._id}>
                {d.name} ({d.specialization}) ₹{d.consultationFee}{!d.isAvailable ? ' - unavailable' : ''}
              </option>
            ))}
          </select>
        </label>
        <label>Date
          <input type="date" value={date} onChange={(e) => setDate(e.target.value)} required />
        </label>
        <label>Time slot
          <select value={timeSlot} onChange={(e) => setTimeSlot(e.target.value)}>
            {SLOTS.map((s) => <option key={s} value={s}>{s}</option>)}
          </select>
        </label>
        <label>Visit type
          <select value={visitType} onChange={(e) => setVisitType(e.target.value)}>
            <option value="in-person">in-person</option>
            <option value="video">video</option>
          </select>
        </label>
        <h3>Payable fee: ₹{payableFee}</h3>
        <button type="submit">Book</button>
      </form>
      {result && <p style={{ color: result.ok ? 'green' : 'red' }}>{result.text}</p>}
    </div>
  );
}