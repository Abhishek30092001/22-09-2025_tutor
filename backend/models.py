from sqlalchemy import Column, Integer, String, Float, Boolean, DateTime, Text, ForeignKey, CheckConstraint
from sqlalchemy.orm import relationship
from database import Base
from datetime import datetime

class User(Base):
    __tablename__ = 'users'
    
    id = Column(Integer, primary_key=True)
    full_name = Column(String(100), nullable=False)
    email = Column(String(100), unique=True, nullable=False)
    password = Column(String(200), nullable=False)
    role = Column(String(10), nullable=False)  # admin, tutor, parent
    profile_pic = Column(String(200))
    created_at = Column(DateTime, default=datetime.utcnow)
    
    __table_args__ = (
        CheckConstraint(role.in_(['admin', 'tutor', 'parent']), name='check_user_role'),
    )

class TutorProfile(Base):
    __tablename__ = 'tutor_profiles'
    
    id = Column(Integer, primary_key=True)
    user_id = Column(Integer, ForeignKey('users.id'), nullable=False)
    subject = Column(String(50), nullable=False)
    class_range = Column(String(50), nullable=False)
    qualification = Column(String(200))
    location = Column(String(100))
    experience = Column(Integer)  # years of experience
    fee = Column(Float)  # hourly rate
    bio = Column(Text)
    profile_pic = Column(String(200))
    approved = Column(Boolean, default=False)
    
    user = relationship("User", backref="tutor_profile")

class ParentProfile(Base):
    __tablename__ = 'parent_profiles'
    
    id = Column(Integer, primary_key=True)
    user_id = Column(Integer, ForeignKey('users.id'), nullable=False)
    phone = Column(String(20))
    address = Column(String(200))
    location = Column(String(100))
    profile_pic = Column(String(200))
    
    user = relationship("User", backref="parent_profile")

class StudentProfile(Base):
    __tablename__ = 'student_profiles'
    
    id = Column(Integer, primary_key=True)
    user_id = Column(Integer, ForeignKey('users.id'), nullable=False)
    full_name = Column(String(100))
    grade_level = Column(String(50))
    phone = Column(String(20))
    address = Column(String(200))
    location = Column(String(100))
    profile_pic = Column(String(200))
    
    user = relationship("User", backref="student_profile")

class Booking(Base):
    __tablename__ = 'bookings'
    
    id = Column(Integer, primary_key=True)
    parent_id = Column(Integer, ForeignKey('users.id'), nullable=False)
    tutor_id = Column(Integer, ForeignKey('users.id'), nullable=False)
    subject = Column(String(50))
    class_level = Column(String(50))
    status = Column(String(20), default='pending')  # pending, approved, completed, cancelled
    created_at = Column(DateTime, default=datetime.utcnow)
    
    parent = relationship("User", foreign_keys=[parent_id])
    tutor = relationship("User", foreign_keys=[tutor_id])

class Payment(Base):
    __tablename__ = 'payments'
    
    id = Column(Integer, primary_key=True)
    booking_id = Column(Integer, ForeignKey('bookings.id'), nullable=False)
    parent_id = Column(Integer, ForeignKey('users.id'), nullable=False)
    tutor_id = Column(Integer, ForeignKey('users.id'), nullable=False)
    amount = Column(Float, nullable=False)
    status = Column(String(20), default='pending')  # pending, paid, released
    created_at = Column(DateTime, default=datetime.utcnow)
    
    booking = relationship("Booking")
    parent = relationship("User", foreign_keys=[parent_id])
    tutor = relationship("User", foreign_keys=[tutor_id])

class Review(Base):
    __tablename__ = 'reviews'
    
    id = Column(Integer, primary_key=True)
    booking_id = Column(Integer, ForeignKey('bookings.id'), nullable=False)
    parent_id = Column(Integer, ForeignKey('users.id'), nullable=False)
    tutor_id = Column(Integer, ForeignKey('users.id'), nullable=False)
    rating = Column(Integer)  # 1-5
    comment = Column(Text)
    created_at = Column(DateTime, default=datetime.utcnow)
    
    booking = relationship("Booking")
    parent = relationship("User", foreign_keys=[parent_id])
    tutor = relationship("User", foreign_keys=[tutor_id])
    
    __table_args__ = (
        CheckConstraint('rating >= 1 AND rating <= 5', name='check_rating_range'),
    )