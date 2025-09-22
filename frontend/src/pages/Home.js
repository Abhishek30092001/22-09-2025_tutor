    import React from 'react';
import { Link } from 'react-router-dom';

const Home = () => {
  return (
    <div>
      {/* Hero Section */}
      <section className="hero">
        <div className="hero-content">
          <h1>Find the Perfect Tutor for Your Child</h1>
          <p>Connect with qualified tutors for personalized learning experiences and academic success.</p>
          <div className="cta-buttons">
            <Link to="/find-tutors" className="btn btn-primary">Find a Tutor</Link>
            <Link to="/register" className="btn btn-outline">Become a Tutor</Link>
          </div>
        </div>
      </section>

      {/* Services Section */}
      <section className="services">
        <h2 className="section-title">How GreatMarks Helps</h2>
        <div className="services-grid">
          <div className="service-card">
            <h3>For Parents</h3>
            <p>Find qualified tutors, manage schedules, and track your child's progress all in one place.</p>
          </div>
          <div className="service-card">
            <h3>For Tutors</h3>
            <p>Showcase your skills, connect with students, and grow your teaching business.</p>
          </div>
          <div className="service-card">
            <h3>For Students</h3>
            <p>Get personalized learning experiences from expert tutors in various subjects.</p>
          </div>
        </div>
      </section>

      {/* How It Works Section */}
      <section className="how-it-works">
        <h2 className="section-title">How It Works</h2>
        <div className="steps">
          <div className="step">
            <div className="step-number">1</div>
            <h3>Sign Up</h3>
            <p>Create an account as a parent or tutor</p>
          </div>
          <div className="step">
            <div className="step-number">2</div>
            <h3>Find or Offer</h3>
            <p>Search for tutors or create your tutor profile</p>
          </div>
          <div className="step">
            <div className="step-number">3</div>
            <h3>Connect</h3>
            <p>Book sessions and start learning</p>
          </div>
          <div className="step">
            <div className="step-number">4</div>
            <h3>Succeed</h3>
            <p>Achieve academic goals with personalized support</p>
          </div>
        </div>
      </section>

      {/* Testimonials Section */}
      <section className="testimonials">
        <h2 className="section-title">What Our Users Say</h2>
        <div className="testimonial-grid">
          <div className="testimonial-card">
            <p className="testimonial-text">
              "GreatMarks helped me find the perfect math tutor for my daughter. Her grades have improved significantly in just a few weeks!"
            </p>
            <p className="testimonial-author">- Sarah Johnson, Parent</p>
          </div>
          <div className="testimonial-card">
            <p className="testimonial-text">
              "As a tutor, GreatMarks has given me the platform to reach more students and grow my teaching business. The payment system is seamless!"
            </p>
            <p className="testimonial-author">- Michael Chen, Tutor</p>
          </div>
          <div className="testimonial-card">
            <p className="testimonial-text">
              "I was struggling with physics until I found an amazing tutor on GreatMarks. The one-on-one sessions made all the difference!"
            </p>
            <p className="testimonial-author">- James Wilson, Student</p>
          </div>
        </div>
      </section>
    </div>
  );
};

export default Home;