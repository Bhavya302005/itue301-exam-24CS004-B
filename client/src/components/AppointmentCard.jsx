const colors = { booked: 'badge-booked', 'checked-in': 'badge-check', 'in-consultation': 'badge-consult', completed: 'badge-completed', cancelled: 'badge-cancelled' };
export default function AppointmentCard({ appointmentNo, doctorName, date, timeSlot, visitType, status, fee, onCancel }) {
  const formatted = new Intl.DateTimeFormat('en-GB', { day: '2-digit', month: '2-digit', year: 'numeric', timeZone: 'UTC' }).format(new Date(date));
  return <article className="appointment-card"><div className="card-top"><span className="eyebrow">{appointmentNo}</span><span className={`badge ${colors[status] || ''}`}>{status}</span></div><h3>{doctorName}</h3><div className="card-meta"><span>{formatted}</span><span>{timeSlot}</span><span>{visitType}{visitType === 'video' && <strong className="video-tag">VIDEO</strong>}</span><span>₹{fee}</span></div>{status === 'booked' && <button className="outline-button" onClick={() => onCancel(appointmentNo)}>Cancel</button>}</article>;
}
