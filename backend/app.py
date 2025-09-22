from flask import Flask, request, jsonify, send_from_directory
from flask_cors import CORS
import os
from database import init_db, db_session
from models import User, TutorProfile, ParentProfile, StudentProfile, Booking, Payment, Review
from werkzeug.security import generate_password_hash, check_password_hash
from werkzeug.utils import secure_filename
import json
from datetime import datetime

app = Flask(__name__)
CORS(app)
app.config['SECRET_KEY'] = 'your-secret-key-here'
app.config['UPLOAD_FOLDER'] = 'uploads'
app.config['MAX_CONTENT_LENGTH'] = 16 * 1024 * 1024  # 16MB max file size

# Ensure upload directory exists
os.makedirs(app.config['UPLOAD_FOLDER'], exist_ok=True)

# Initialize database
init_db()

@app.teardown_appcontext
def shutdown_session(exception=None):
    db_session.remove()

# Helper function for allowed files
def allowed_file(filename):
    return '.' in filename and filename.rsplit('.', 1)[1].lower() in {'png', 'jpg', 'jpeg', 'gif'}

# Auth routes
@app.route('/api/register', methods=['POST'])
def register():
    data = request.get_json()
    required_fields = ['full_name', 'email', 'password', 'role']
    
    if not all(field in data for field in required_fields):
        return jsonify({'error': 'Missing required fields'}), 400
    
    if User.query.filter_by(email=data['email']).first():
        return jsonify({'error': 'User already exists'}), 409
    
    hashed_password = generate_password_hash(data['password'])
    new_user = User(
        full_name=data['full_name'],
        email=data['email'],
        password=hashed_password,
        role=data['role']
    )
    
    db_session.add(new_user)
    db_session.commit()
    
    # Create profile based on role
    if data['role'] == 'tutor':
        tutor_profile = TutorProfile(
            user_id=new_user.id,
            subject=data.get('subject', ''),
            class_range=data.get('class_range', ''),
            qualification=data.get('qualification', ''),
            location=data.get('location', ''),
            experience=data.get('experience', 0),
            fee=data.get('fee', 0),
            bio=data.get('bio', '')
        )
        db_session.add(tutor_profile)
    elif data['role'] == 'parent':
        parent_profile = ParentProfile(
            user_id=new_user.id,
            phone=data.get('phone', ''),
            address=data.get('address', ''),
            location=data.get('location', '')
        )
        db_session.add(parent_profile)
    
    db_session.commit()
    
    return jsonify({'message': 'User created successfully', 'user_id': new_user.id}), 201

@app.route('/api/login', methods=['POST'])
def login():
    data = request.get_json()
    email = data.get('email')
    password = data.get('password')
    
    if not email or not password:
        return jsonify({'error': 'Email and password required'}), 400
    
    user = User.query.filter_by(email=email).first()
    
    if user and check_password_hash(user.password, password):
        return jsonify({
            'message': 'Login successful',
            'user_id': user.id,
            'role': user.role,
            'full_name': user.full_name
        }), 200
    
    return jsonify({'error': 'Invalid credentials'}), 401

# Tutor routes
@app.route('/api/tutors', methods=['GET'])
def get_tutors():
    tutors = TutorProfile.query.filter_by(approved=True).all()
    result = []
    
    for tutor in tutors:
        user = User.query.get(tutor.user_id)
        result.append({
            'id': tutor.id,
            'user_id': tutor.user_id,
            'full_name': user.full_name,
            'subject': tutor.subject,
            'class_range': tutor.class_range,
            'qualification': tutor.qualification,
            'location': tutor.location,
            'experience': tutor.experience,
            'fee': tutor.fee,
            'bio': tutor.bio,
            'profile_pic': tutor.profile_pic or user.profile_pic,
            'rating': calculate_tutor_rating(tutor.user_id)
        })
    
    return jsonify(result), 200

def calculate_tutor_rating(tutor_id):
    reviews = Review.query.filter_by(tutor_id=tutor_id).all()
    if not reviews:
        return 0
    return sum([r.rating for r in reviews]) / len(reviews)

@app.route('/api/tutor/<int:tutor_id>', methods=['GET'])
def get_tutor(tutor_id):
    tutor = TutorProfile.query.get(tutor_id)
    if not tutor:
        return jsonify({'error': 'Tutor not found'}), 404
    
    user = User.query.get(tutor.user_id)
    reviews = Review.query.filter_by(tutor_id=tutor.user_id).all()
    
    review_data = []
    for review in reviews:
        parent = User.query.get(review.parent_id)
        review_data.append({
            'rating': review.rating,
            'comment': review.comment,
            'parent_name': parent.full_name if parent else 'Unknown',
            'created_at': review.created_at.strftime('%Y-%m-%d')
        })
    
    return jsonify({
        'id': tutor.id,
        'user_id': tutor.user_id,
        'full_name': user.full_name,
        'subject': tutor.subject,
        'class_range': tutor.class_range,
        'qualification': tutor.qualification,
        'location': tutor.location,
        'experience': tutor.experience,
        'fee': tutor.fee,
        'bio': tutor.bio,
        'profile_pic': tutor.profile_pic or user.profile_pic,
        'rating': calculate_tutor_rating(tutor.user_id),
        'reviews': review_data
    }), 200

# Booking routes
@app.route('/api/bookings', methods=['POST'])
def create_booking():
    data = request.get_json()
    required_fields = ['parent_id', 'tutor_id', 'subject', 'class_level']
    
    if not all(field in data for field in required_fields):
        return jsonify({'error': 'Missing required fields'}), 400
    
    new_booking = Booking(
        parent_id=data['parent_id'],
        tutor_id=data['tutor_id'],
        subject=data['subject'],
        class_level=data['class_level'],
        status='pending'
    )
    
    db_session.add(new_booking)
    db_session.commit()
    
    return jsonify({'message': 'Booking created successfully', 'booking_id': new_booking.id}), 201

@app.route('/api/bookings/user/<int:user_id>', methods=['GET'])
def get_user_bookings(user_id):
    user = User.query.get(user_id)
    if not user:
        return jsonify({'error': 'User not found'}), 404
    
    if user.role == 'parent':
        bookings = Booking.query.filter_by(parent_id=user_id).all()
    elif user.role == 'tutor':
        bookings = Booking.query.filter_by(tutor_id=user_id).all()
    else:
        return jsonify({'error': 'Invalid user role'}), 400
    
    result = []
    for booking in bookings:
        tutor = User.query.get(booking.tutor_id)
        parent = User.query.get(booking.parent_id)
        tutor_profile = TutorProfile.query.filter_by(user_id=booking.tutor_id).first()
        
        result.append({
            'id': booking.id,
            'tutor_name': tutor.full_name if tutor else 'Unknown',
            'parent_name': parent.full_name if parent else 'Unknown',
            'subject': booking.subject,
            'class_level': booking.class_level,
            'status': booking.status,
            'created_at': booking.created_at.strftime('%Y-%m-%d %H:%M')
        })
    
    return jsonify(result), 200

# Payment routes
@app.route('/api/payments', methods=['POST'])
def create_payment():
    data = request.get_json()
    required_fields = ['booking_id', 'parent_id', 'tutor_id', 'amount']
    
    if not all(field in data for field in required_fields):
        return jsonify({'error': 'Missing required fields'}), 400
    
    new_payment = Payment(
        booking_id=data['booking_id'],
        parent_id=data['parent_id'],
        tutor_id=data['tutor_id'],
        amount=data['amount'],
        status='pending'
    )
    
    db_session.add(new_payment)
    db_session.commit()
    
    return jsonify({'message': 'Payment created successfully', 'payment_id': new_payment.id}), 201

# Review routes
@app.route('/api/reviews', methods=['POST'])
def create_review():
    data = request.get_json()
    required_fields = ['booking_id', 'parent_id', 'tutor_id', 'rating']
    
    if not all(field in data for field in required_fields):
        return jsonify({'error': 'Missing required fields'}), 400
    
    # Check if review already exists for this booking
    existing_review = Review.query.filter_by(booking_id=data['booking_id']).first()
    if existing_review:
        return jsonify({'error': 'Review already exists for this booking'}), 400
    
    new_review = Review(
        booking_id=data['booking_id'],
        parent_id=data['parent_id'],
        tutor_id=data['tutor_id'],
        rating=data['rating'],
        comment=data.get('comment', '')
    )
    
    db_session.add(new_review)
    db_session.commit()
    
    return jsonify({'message': 'Review created successfully'}), 201

# Admin routes
@app.route('/api/admin/tutors/pending', methods=['GET'])
def get_pending_tutors():
    tutors = TutorProfile.query.filter_by(approved=False).all()
    result = []
    
    for tutor in tutors:
        user = User.query.get(tutor.user_id)
        result.append({
            'id': tutor.id,
            'user_id': tutor.user_id,
            'full_name': user.full_name,
            'subject': tutor.subject,
            'class_range': tutor.class_range,
            'qualification': tutor.qualification,
            'location': tutor.location,
            'experience': tutor.experience,
            'fee': tutor.fee,
            'bio': tutor.bio
        })
    
    return jsonify(result), 200

@app.route('/api/admin/tutors/approve/<int:tutor_id>', methods=['POST'])
def approve_tutor(tutor_id):
    tutor = TutorProfile.query.get(tutor_id)
    if not tutor:
        return jsonify({'error': 'Tutor not found'}), 404
    
    tutor.approved = True
    db_session.commit()
    
    return jsonify({'message': 'Tutor approved successfully'}), 200

@app.route('/api/admin/payments/pending', methods=['GET'])
def get_pending_payments():
    payments = Payment.query.filter_by(status='pending').all()
    result = []
    
    for payment in payments:
        tutor = User.query.get(payment.tutor_id)
        parent = User.query.get(payment.parent_id)
        booking = Booking.query.get(payment.booking_id)
        
        result.append({
            'id': payment.id,
            'booking_id': payment.booking_id,
            'tutor_name': tutor.full_name if tutor else 'Unknown',
            'parent_name': parent.full_name if parent else 'Unknown',
            'amount': payment.amount,
            'status': payment.status,
            'created_at': payment.created_at.strftime('%Y-%m-%d %H:%M')
        })
    
    return jsonify(result), 200

@app.route('/api/admin/payments/release/<int:payment_id>', methods=['POST'])
def release_payment(payment_id):
    payment = Payment.query.get(payment_id)
    if not payment:
        return jsonify({'error': 'Payment not found'}), 404
    
    payment.status = 'released'
    db_session.commit()
    
    return jsonify({'message': 'Payment released successfully'}), 200

# File upload route
@app.route('/api/upload', methods=['POST'])
def upload_file():
    if 'file' not in request.files:
        return jsonify({'error': 'No file part'}), 400
    
    file = request.files['file']
    if file.filename == '':
        return jsonify({'error': 'No selected file'}), 400
    
    if file and allowed_file(file.filename):
        filename = secure_filename(file.filename)
        file_path = os.path.join(app.config['UPLOAD_FOLDER'], filename)
        file.save(file_path)
        
        return jsonify({'message': 'File uploaded successfully', 'filename': filename}), 200
    
    return jsonify({'error': 'File type not allowed'}), 400

@app.route('/uploads/<filename>')
def uploaded_file(filename):
    return send_from_directory(app.config['UPLOAD_FOLDER'], filename)

if __name__ == '__main__':
    app.run(debug=True)