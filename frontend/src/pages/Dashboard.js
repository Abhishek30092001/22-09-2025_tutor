import React, { useState, useEffect } from 'react';

const Dashboard = ({ user }) => {
  const [bookings, setBookings] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (user) {
      fetchBookings();
    }
  }, [user]);

  const fetchBookings = async () => {
    try {
      const response = await fetch(`http://localhost:5000/api/bookings/user/${user.user_id}`);
      const data = await response.json();
      setBookings(data);
    } catch (error) {
      console.error('Error fetching bookings:', error);
    } finally {
      setLoading(false);
    }
  };

  if (!user) {
    return <div>Please log in to view your dashboard.</div>;
  }

  return (
    <div className="dashboard">
      <div className="dashboard-header">
        <h1>Welcome, {user.full_name}</h1>
        <p>Here's your activity and bookings information.</p>
      </div>

      <div className="dashboard-cards">
        <div className="dashboard-card">
          <h3>Total Bookings</h3>
          <p style={{ fontSize: '2rem', fontWeight: 'bold' }}>{bookings.length}</p>
        </div>
        <div className="dashboard-card">
          <h3>Pending Bookings</h3>
          <p style={{ fontSize: '2rem', fontWeight: 'bold' }}>
            {bookings.filter(b => b.status === 'pending').length}
          </p>
        </div>
        <div className="dashboard-card">
          <h3>Completed Sessions</h3>
          <p style={{ fontSize: '2rem', fontWeight: 'bold' }}>
            {bookings.filter(b => b.status === 'completed').length}
          </p>
        </div>
      </div>

      <div className="dashboard-card">
        <h3>Recent Bookings</h3>
        {loading ? (
          <p>Loading bookings...</p>
        ) : bookings.length > 0 ? (
          <table style={{ width: '100%', borderCollapse: 'collapse' }}>
            <thead>
              <tr style={{ borderBottom: '2px solid #eee' }}>
                <th style={{ textAlign: 'left', padding: '0.5rem' }}>Tutor/Parent</th>
                <th style={{ textAlign: 'left', padding: '0.5rem' }}>Subject</th>
                <th style={{ textAlign: 'left', padding: '0.5rem' }}>Level</th>
                <th style={{ textAlign: 'left', padding: '0.5rem' }}>Status</th>
                <th style={{ textAlign: 'left', padding: '0.5rem' }}>Date</th>
              </tr>
            </thead>
            <tbody>
              {bookings.map(booking => (
                <tr key={booking.id} style={{ borderBottom: '1px solid #eee' }}>
                  <td style={{ padding: '0.5rem' }}>
                    {user.role === 'parent' ? booking.tutor_name : booking.parent_name}
                  </td>
                  <td style={{ padding: '0.5rem' }}>{booking.subject}</td>
                  <td style={{ padding: '0.5rem' }}>{booking.class_level}</td>
                  <td style={{ padding: '0.5rem' }}>
                    <span style={{
                      padding: '0.25rem 0.5rem',
                      borderRadius: '4px',
                      backgroundColor: 
                        booking.status === 'approved' ? '#d4edda' :
                        booking.status === 'pending' ? '#fff3cd' :
                        booking.status === 'completed' ? '#d1ecf1' :
                        '#f8d7da',
                      color: 
                        booking.status === 'approved' ? '#155724' :
                        booking.status === 'pending' ? '#856404' :
                        booking.status === 'completed' ? '#0c5460' :
                        '#721c24'
                    }}>
                      {booking.status}
                    </span>
                  </td>
                  <td style={{ padding: '0.5rem' }}>{booking.created_at}</td>
                </tr>
              ))}
            </tbody>
          </table>
        ) : (
          <p>No bookings found.</p>
        )}
      </div>
    </div>
  );
};

export default Dashboard;