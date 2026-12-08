const STATUS_COLORS = {
  booked: '#2563eb',
  'checked-in': '#0d9488',
  'in-consultation': '#ea580c',
  completed: '#16a34a',
  cancelled: '#6b7280'
};

function formatDate(date) {
  const [y, m, d] = String(date).slice(0, 10).split('-');
  return `${d}/${m}/${y}`;
}

export default function AppointmentCard({
  appointmentNo, doctorName, date, timeSlot, visitType, status, fee, onCancel
}) {
  return (
    <div style={{ border: '1px solid #ddd', borderRadius: 8, padding: 16, margin: '12px 0', maxWidth: 520 }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        <strong>{appointmentNo}</strong>
        <span>
          {visitType === 'video' && (
            <span style={{ background: '#7c3aed', color: '#fff', padding: '2px 8px', borderRadius: 4, fontSize: 12, marginRight: 8 }}>
              VIDEO
            </span>
          )}
          <span style={{ background: STATUS_COLORS[status], color: '#fff', padding: '3px 12px', borderRadius: 999, fontSize: 13 }}>
            {status}
          </span>
        </span>
      </div>
      <p>Doctor: {doctorName}</p>
      <p>Date: {formatDate(date)} | Time: {timeSlot}</p>
      <p>Visit type: {visitType} | Fee: ₹{fee}</p>
      {status === 'booked' && (
        <button onClick={() => onCancel(appointmentNo)}>Cancel</button>
      )}
    </div>
  );
}