import stripe
from flask import jsonify

# This is a simplified payment gateway integration
# In production, use proper authentication and error handling

class PaymentGateway:
    def __init__(self):
        # Initialize with your payment gateway credentials
        self.stripe_api_key = "your-stripe-api-key"
        stripe.api_key = self.stripe_api_key
    
    def create_payment_intent(self, amount, currency='usd'):
        try:
            intent = stripe.PaymentIntent.create(
                amount=int(amount * 100),  # Convert to cents
                currency=currency,
                metadata={'integration_check': 'accept_a_payment'}
            )
            return {
                'client_secret': intent.client_secret,
                'payment_intent_id': intent.id,
                'status': 'success'
            }
        except stripe.error.StripeError as e:
            return {'error': str(e), 'status': 'failed'}
    
    def confirm_payment(self, payment_intent_id):
        try:
            intent = stripe.PaymentIntent.retrieve(payment_intent_id)
            if intent.status == 'succeeded':
                return {'status': 'succeeded', 'message': 'Payment confirmed'}
            else:
                return {'status': 'failed', 'message': 'Payment not completed'}
        except stripe.error.StripeError as e:
            return {'error': str(e), 'status': 'failed'}
    
    def refund_payment(self, payment_intent_id, amount=None):
        try:
            refund_params = {'payment_intent': payment_intent_id}
            if amount:
                refund_params['amount'] = int(amount * 100)
            
            refund = stripe.Refund.create(**refund_params)
            return {'status': 'success', 'refund_id': refund.id}
        except stripe.error.StripeError as e:
            return {'error': str(e), 'status': 'failed'}