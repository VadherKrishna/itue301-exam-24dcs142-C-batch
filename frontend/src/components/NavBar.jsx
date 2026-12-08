import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

export default function NavBar() {
  const { token, role, user, logout } = useAuth();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate('/');
  };

  return (
    <nav style={{ display: 'flex', gap: 16, padding: '12px 24px', background: '#1e3a8a', color: '#fff', alignItems: 'center' }}>
      <strong>MediSlot</strong>
      {!token && <Link style={{ color: '#fff' }} to="/">Login</Link>}
      {token && role === 'patient' && (
        <>
          <Link style={{ color: '#fff' }} to="/book">Book Appointment</Link>
          <Link style={{ color: '#fff' }} to="/my-appointments">My Appointments</Link>
        </>
      )}
      {token && role === 'doctor' && <Link style={{ color: '#fff' }} to="/doctor">Doctor Panel</Link>}
      {token && (
        <span style={{ marginLeft: 'auto' }}>
          {user?.name} ({role}){' '}
          <button onClick={handleLogout}>Logout</button>
        </span>
      )}
    </nav>
  );
}