import React, { useState, useEffect } from 'react';

const AdminPanel = ({ user }) => {
  const [activeTab, setActiveTab] = useState('tutors');
  const [pendingTutors, setPendingTutors] = useState([]);
  const [pendingPayments, setPendingPayments] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (user && user.role === 'admin') {
      fetchData();
    }
  }, [user, activeTab]);

  const fetchData = async () => {
    try {
      if (activeTab === 'tutors') {
        const response = await fetch('http://localhost:5000/api/admin/tutors/pending');
        const data = await response.json();
        setPendingTutors(data);
      } else if (activeTab === 'payments') {
        const response = await fetch('http://localhost:5000/api/admin/payments/pending');
        const data = await response.json();
        setPendingPayments(data);
      }
    } catch (error) {
      console.error('Error fetching data:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleApproveTutor = async (tutorId) => {
    try {
      const response = await fetch(`http://localhost:5000/api/admin/tutors/approve/${tutorId}`, {
        method: 'POST'
      });

      if (response.ok) {
        setPendingTutors(pendingTutors.filter(tutor => tutor.id !== tutorId));
        alert('Tutor approved successfully');
      } else {
        alert('Failed to approve tutor');
      }
    } catch (error) {
      console.error('Error approving tutor:', error);
      alert('Network error. Please try again.');
    }
  };

  const handleReleasePayment = async (paymentId) => {
    try {
      const response = await fetch(`http://localhost:5000/api/admin/payments/release/${paymentId}`, {
        method: 'POST'
      });

      if (response.ok) {
        setPendingPayments(pendingPayments.filter(payment => payment.id !== paymentId));
        alert('Payment released successfully');
      } else {
        alert('Failed to release payment');
      }
    } catch (error) {
      console.error('Error releasing payment:', error);
      alert('Network error. Please try again.');
    }
  };

  if (!user || user.role !== 'admin') {
    return <div>Access denied. Admin privileges required.</div>;
  }

  return (
    <div className="admin-panel">
      <h1>Admin Panel</h1>
      
      <div className="admin-tabs">
        <button 
          className={`admin-tab ${activeTab === 'tutors' ? 'active' : ''}`}
          onClick={() => setActiveTab('tutors')}
        >
          Pending Tutors
        </button>
        <button 
          className={`admin-tab ${activeTab === 'payments' ? 'active' : ''}`}
          onClick={() => setActiveTab('payments')}
        >
          Pending Payments
        </button>
      </div>

      <div className="admin-content">
        {activeTab === 'tutors' && (
          <div>
            <h2>Pending Tutor Approvals</h2>
            {loading ? (
              <p>Loading tutors...</p>
            ) : pendingTutors.length > 0 ? (
              <table style={{ width: '100%', borderCollapse: 'collapse' }}>
                <thead>
                  <tr style={{ borderBottom: '2px solid #eee' }}>
                    <th style={{ textAlign: 'left', padding: '0.5rem' }}>Name</th>
                    <th style={{ textAlign: 'left', padding: '0.5rem' }}>Subject</th>
                    <th style={{ textAlign: 'left', padding: '0.5rem' }}>Qualification</th>
                    <th style={{ textAlign: 'left', padding: '0.5rem' }}>Experience</th>
                    <th style={{ textAlign: 'left', padding: '0.5rem' }}>Fee</th>
                    <th style={{ textAlign: 'left', padding: '0.5rem' }}>Action</th>
                  </tr>
                </thead>
                <tbody>
                  {pendingTutors.map(tutor => (
                    <tr key={tutor.id} style={{ borderBottom: '1px solid #eee' }}>
                      <td style={{ padding: '0.5rem' }}>{tutor.full_name}</td>
                      <td style={{ padding: '0.5rem' }}>{tutor.subject}</td>
                      <td style={{ padding: '0.5rem' }}>{tutor.qualification}</td>
                      <td style={{ padding: '0.5rem' }}>{tutor.experience} years</td>
                      <td style={{ padding: '0.5rem' }}>${tutor.fee}/hour</td>
                      <td style={{ padding: '0.5rem' }}>
                        <button 
                          onClick={() => handleApproveTutor(tutor.id)}
                          style={{
                            padding: '0.25rem 0.5rem',
                            background: '#28a745',
                            color: 'white',
                            border: 'none',
                            borderRadius: '4px',
                            cursor: 'pointer'
                          }}
                        >
                          Approve
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            ) : (
              <p>No pending tutor approvals.</p>
            )}
          </div>
        )}

        {activeTab === 'payments' && (
          <div>
            <h2>Pending Payments</h2>
            {loading ? (
              <p>Loading payments...</p>
            ) : pendingPayments.length > 0 ? (
              <table style={{ width: '100%', borderCollapse: 'collapse' }}>
                <thead>
                  <tr style={{ borderBottom: '2px solid #eee' }}>
                    <th style={{ textAlign: 'left', padding: '0.5rem' }}>Booking ID</th>
                    <th style={{ textAlign: 'left', padding: '0.5rem' }}>Tutor</th>
                    <th style={{ textAlign: 'left', padding: '0.5rem' }}>Parent</th>
                    <th style={{ textAlign: 'left', padding: '0.5rem' }}>Amount</th>
                    <th style={{ textAlign: 'left', padding: '0.5rem' }}>Date</th>
                    <th style={{ textAlign: 'left', padding: '0.5rem' }}>Action</th>
                  </tr>
                </thead>
                <tbody>
                  {pendingPayments.map(payment => (
                    <tr key={payment.id} style={{ borderBottom: '1px solid #eee' }}>
                      <td style={{ padding: '0.5rem' }}>{payment.booking_id}</td>
                      <td style={{ padding: '0.5rem' }}>{payment.tutor_name}</td>
                      <td style={{ padding: '0.5rem' }}>{payment.parent_name}</td>
                      <td style={{ padding: '0.5rem' }}>${payment.amount}</td>
                      <td style={{ padding: '0.5rem' }}>{payment.created_at}</td>
                      <td style={{ padding: '0.5rem' }}>
                        <button 
                          onClick={() => handleReleasePayment(payment.id)}
                          style={{
                            padding: '0.25rem 0.5rem',
                            background: '#17a2b8',
                            color: 'white',
                            border: 'none',
                            borderRadius: '4px',
                            cursor: 'pointer'
                          }}
                        >
                          Release Payment
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            ) : (
              <p>No pending payments.</p>
            )}
          </div>
        )}
      </div>
    </div>
  );
};

export default AdminPanel;