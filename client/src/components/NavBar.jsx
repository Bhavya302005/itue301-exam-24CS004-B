import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
export default function NavBar() {
  const { user, role, token, logout } = useAuth(); const navigate = useNavigate();
  return <header className="nav"><Link className="brand" to={token ? (role === 'doctor' ? '/doctor' : '/book') : '/'}>Medi<span>Slot</span><small>CLINIC</small></Link><nav>{token && <><span className="nav-name">{user?.name}</span>{role === 'patient' && <><Link to="/book">Book</Link><Link to="/my-appointments">My appointments</Link></>}{role === 'doctor' && <Link to="/doctor">Doctor panel</Link>}<button className="text-button" onClick={() => { logout(); navigate('/'); }}>Log out</button></>}</nav></header>;
}
