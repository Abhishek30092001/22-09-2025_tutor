import React, { useState, useEffect } from 'react';
import { useParams } from 'react-router-dom';

const TutorProfile = ({ user }) => {
  const { id } = useParams();
  const [tutor, setTutor] = useState(null);
  const [loading, setLoading] = useState(true);
  const [booking, setBooking] = useState({
    subject: '',
    class_level: ''
  });

  useEffect(() => {
    fetchTutor();
  }, [id]);

  const fetchTutor = async () => {
    try {
      const response = await fetch(`http://localhost:5000/api/tutor/${id}`);
      const data = await response.json();
      setTutor(data);
    } catch (error) {
      console.error('Error fetching tutor:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleBookingChange = (e) => {
    setBooking({
      ...booking,
      [e.target.name]: e.target.value
    });
  };

  const handleBookSession = async () => {
    if (!user) {
      alert('Please log in to book a session');
      return;
    }

    try {
      const response = await fetch('http://localhost:5000/api/bookings', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          parent_id: user.user_id,
          tutor_id: tutor.user_id,
          subject: booking.subject,
          class_level: booking.class_level
        }),
      });

      const data = await response.json();

      if (response.ok) {
        alert('Booking request sent successfully!');
        setBooking({ subject: '', class_level: '' });
      } else {
        alert(data.error || 'Failed to book session');
      }
    } catch (error) {
      console.error('Error booking session:', error);
      alert('Network error. Please try again.');
    }
  };

  if (loading) {
    return <div className="loading">Loading tutor profile...</div>;
  }

  if (!tutor) {
    return <div>Tutor not found</div>;
  }

  return (
    <div style={{ padding: '2rem', maxWidth: '1000px', margin: '0 auto' }}>
      <div style={{ display: 'flex', gap: '2rem', marginBottom: '2rem', flexWrap: 'wrap' }}>
        <div style={{ flex: '1', minWidth: '300px' }}>
          <img 
            src={tutor.profile_pic || '/default-avatar.png'} 
            alt={tutor.full_name}
            style={{ width: '100%', borderRadius: '8px', marginBottom: '1rem' }}
          />
          <h1>{tutor.full_name}</h1>
          <p style={{ fontSize: '1.2rem', color: '#4e73df', marginBottom: '0.5rem' }}>
            {tutor.subject} Tutor
          </p>
          <p style={{ marginBottom: '0.5rem' }}>📍 {tutor.location}</p>
          <p style={{ marginBottom: '0.5rem' }}>
            ⭐ {tutor.rating.toFixed(1)} ({tutor.reviews.length} reviews)
          </p>
          <p style={{ fontSize: '1.5rem', fontWeight: 'bold', marginBottom: '1rem' }}>
            ${tutor.fee}/hour
          </p>
        </div>

        <div style={{ flex: '2', minWidth: '300px' }}>
          <div style={{ background: 'white', padding: '2rem', borderRadius: '8px', boxShadow: '0 5px 15px rgba(0,0,0,0.1)' }}>
            <h2>Book a Session</h2>
            <div style={{ marginBottom: '1rem' }}>
              <label style={{ display: 'block', marginBottom: '0.5rem' }}>Subject</label>
              <input
                type="text"
                name="subject"
                value={booking.subject}
                onChange={handleBookingChange}
                style={{ width: '100%', padding: '0.5rem', border: '1px solid #ddd', borderRadius: '4px' }}
                placeholder="e.g., Mathematics, Physics"
              />
            </div>
            <div style={{ marginBottom: '1rem' }}>
              <label style={{ display: 'block', marginBottom: '0.5rem' }}>Class Level</label>
              <input
                type="text"
                name="class_level"
                value={booking.class_level}
                onChange={handleBookingChange}
                style={{ width: '100%', padding: '0.5rem', border: '1px solid #ddd', borderRadius: '4px' }}
                placeholder="e.g., Grade 5, High School"
              />
            </div>
            <button 
              onClick={handleBookSession}
              style={{
                padding: '0.8rem 2rem',
                background: '#4e73df',
                color: 'white',
                border: 'none',
                borderRadius: '4px',
                cursor: 'pointer',
                fontSize: '1.1rem'
              }}
            >
              Request Booking
            </button>
          </div>
        </div>
      </div>

      <div style={{ background: 'white', padding: '2rem', borderRadius: '8px', boxShadow: '0 5px 15px rgba(0,0,0,0.1)', marginBottom: '2rem' }}>
        <h2>About Me</h2>
        <p style={{ lineHeight: '1.6' }}>{tutor.bio}</p>
        
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: '1rem', marginTop: '1.5rem' }}>
          <div>
            <h3>Experience</h3>
            <p>{tutor.experience} years</p>
          </div>
          <div>
            <h3>Qualification</h3>
            <p>{tutor.qualification}</p>
          </div>
          <div>
            <h3>Class Range</h3>
            <p>{tutor.class_range}</p>
          </div>
        </div>
      </div>

      <div style={{ background: 'white', padding: '2rem', borderRadius: '8px', boxShadow: '0 5px 15px rgba(0,0,0,0.1)' }}>
        <h2>Reviews ({tutor.reviews.length})</h2>
        {tutor.reviews.length > 0 ? (
          <div>
            {tutor.reviews.map(review => (
              <div key={review.id} style={{ padding: '1rem 0', borderBottom: '1px solid #eee' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '0.5rem' }}>
                  <h4>{review.parent_name}</h4>
                  <div>
                    {'★'.repeat(review.rating)}
                    {'☆'.repeat(5 - review.rating)}
                  </div>
                </div>
                <p style={{ color: '#666' }}>{review.comment}</p>
                <small style={{ color: '#999' }}>{review.created_at}</small>
              </div>
            ))}
          </div>
        ) : (
          <p>No reviews yet.</p>
        )}
      </div>
    </div>
  );
};

export default TutorProfile;