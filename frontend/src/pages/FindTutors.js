import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';

const FindTutors = () => {
  const [tutors, setTutors] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filters, setFilters] = useState({
    subject: '',
    location: '',
    maxFee: ''
  });

  useEffect(() => {
    fetchTutors();
  }, []);

  const fetchTutors = async () => {
    try {
      const response = await fetch('http://localhost:5000/api/tutors');
      const data = await response.json();
      setTutors(data);
    } catch (error) {
      console.error('Error fetching tutors:', error);
    } finally {
      setLoading(false);
    }
  };

  const filteredTutors = tutors.filter(tutor => {
    return (
      (filters.subject === '' || tutor.subject.toLowerCase().includes(filters.subject.toLowerCase())) &&
      (filters.location === '' || tutor.location.toLowerCase().includes(filters.location.toLowerCase())) &&
      (filters.maxFee === '' || tutor.fee <= parseFloat(filters.maxFee))
    );
  });

  if (loading) {
    return <div className="loading">Loading tutors...</div>;
  }

  return (
    <div>
      <div className="hero">
        <div className="hero-content">
          <h1>Find Your Perfect Tutor</h1>
          <p>Browse our qualified tutors and find the right match for your learning needs.</p>
        </div>
      </div>

      <div className="tutors-container">
        <div className="filters" style={{ padding: '2rem', background: '#f8f9fa' }}>
          <h3>Filter Tutors</h3>
          <div style={{ display: 'flex', gap: '1rem', flexWrap: 'wrap' }}>
            <input
              type="text"
              placeholder="Subject"
              value={filters.subject}
              onChange={(e) => setFilters({ ...filters, subject: e.target.value })}
              style={{ padding: '0.5rem', borderRadius: '4px', border: '1px solid #ddd' }}
            />
            <input
              type="text"
              placeholder="Location"
              value={filters.location}
              onChange={(e) => setFilters({ ...filters, location: e.target.value })}
              style={{ padding: '0.5rem', borderRadius: '4px', border: '1px solid #ddd' }}
            />
            <input
              type="number"
              placeholder="Max Fee ($)"
              value={filters.maxFee}
              onChange={(e) => setFilters({ ...filters, maxFee: e.target.value })}
              style={{ padding: '0.5rem', borderRadius: '4px', border: '1px solid #ddd' }}
            />
          </div>
        </div>

        <div className="tutors-grid">
          {filteredTutors.map(tutor => (
            <div key={tutor.id} className="tutor-card">
              <img 
                src={tutor.profile_pic || '/default-avatar.png'} 
                alt={tutor.full_name}
                className="tutor-image"
              />
              <div className="tutor-info">
                <h3 className="tutor-name">{tutor.full_name}</h3>
                <p className="tutor-subject">{tutor.subject}</p>
                <p className="tutor-location">{tutor.location}</p>
                <p className="tutor-rating">
                  {'★'.repeat(Math.round(tutor.rating))}
                  {'☆'.repeat(5 - Math.round(tutor.rating))}
                  ({tutor.rating.toFixed(1)})
                </p>
                <p className="tutor-fee">${tutor.fee}/hour</p>
                <Link to={`/tutor/${tutor.id}`} className="btn btn-primary">
                  View Profile
                </Link>
              </div>
            </div>
          ))}
        </div>

        {filteredTutors.length === 0 && (
          <div style={{ textAlign: 'center', padding: '2rem' }}>
            <h3>No tutors found matching your criteria</h3>
            <p>Try adjusting your filters or check back later for new tutors.</p>
          </div>
        )}
      </div>
    </div>
  );
};

export default FindTutors;