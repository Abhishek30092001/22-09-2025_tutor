import smtplib
from email.mime.text import MIMEText
from email.mime.multipart import MIMEMultipart
from flask import current_app

class NotificationSystem:
    def __init__(self):
        self.smtp_server = "smtp.gmail.com"
        self.smtp_port = 587
        self.email_address = "your-email@gmail.com"
        self.email_password = "your-app-password"
    
    def send_email(self, to_email, subject, message):
        try:
            msg = MIMEMultipart()
            msg['From'] = self.email_address
            msg['To'] = to_email
            msg['Subject'] = subject
            
            msg.attach(MIMEText(message, 'plain'))
            
            server = smtplib.SMTP(self.smtp_server, self.smtp_port)
            server.starttls()
            server.login(self.email_address, self.email_password)
            text = msg.as_string()
            server.sendmail(self.email_address, to_email, text)
            server.quit()
            
            return True
        except Exception as e:
            print(f"Email sending failed: {e}")
            return False
    
    def send_booking_confirmation(self, to_email, tutor_name, booking_date):
        subject = "GreatMarks - Booking Confirmation"
        message = f"""
        Dear Student/Parent,
        
        Your booking with {tutor_name} has been confirmed for {booking_date}.
        
        Thank you for choosing GreatMarks!
        
        Best regards,
        GreatMarks Team
        """
        return self.send_email(to_email, subject, message)
    
    def send_payment_confirmation(self, to_email, amount, tutor_name):
        subject = "GreatMarks - Payment Confirmation"
        message = f"""
        Dear Student/Parent,
        
        Your payment of ${amount} for sessions with {tutor_name} has been confirmed.
        
        Thank you for choosing GreatMarks!
        
        Best regards,
        GreatMarks Team
        """
        return self.send_email(to_email, subject, message)
    
    def send_tutor_approval(self, to_email, approved=True):
        status = "approved" if approved else "rejected"
        subject = f"GreatMarks - Tutor Application {status}"
        message = f"""
        Dear Tutor,
        
        Your tutor application has been {status}.
        
        {'' if approved else 'Please contact support for more information.'}
        
        Thank you for your interest in GreatMarks!
        
        Best regards,
        GreatMarks Team
        """
        return self.send_email(to_email, subject, message)