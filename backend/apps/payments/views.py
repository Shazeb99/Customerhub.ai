import uuid
from rest_framework import status, permissions
from rest_framework.response import Response
from rest_framework.views import APIView

from .models import Payment
from .serializers import PaymentSerializer, SimulatePaymentSerializer
from apps.orders.models import Order


class SimulatePaymentView(APIView):
    """Simulate a payment (COD or dummy online payment)."""
    permission_classes = [permissions.IsAuthenticated]

    def post(self, request):
        serializer = SimulatePaymentSerializer(data=request.data)
        serializer.is_valid(raise_exception=True)

        try:
            order = Order.objects.get(
                pk=serializer.validated_data['order_id'],
                customer=request.user
            )
        except Order.DoesNotExist:
            return Response({'error': 'Order not found.'}, status=status.HTTP_404_NOT_FOUND)

        if hasattr(order, 'payment') and order.payment.status == Payment.Status.COMPLETED:
            return Response({'error': 'Order already paid.'}, status=status.HTTP_400_BAD_REQUEST)

        # Simulate payment processing
        payment, created = Payment.objects.get_or_create(
            order=order,
            defaults={
                'amount': order.total,
                'method': order.payment_method,
                'status': Payment.Status.COMPLETED,
                'transaction_id': f'SIM-{uuid.uuid4().hex[:12].upper()}',
                'metadata': {'simulation': True},
            }
        )

        if not created:
            payment.status = Payment.Status.COMPLETED
            payment.transaction_id = f'SIM-{uuid.uuid4().hex[:12].upper()}'
            payment.save()

        # Update order payment status
        order.payment_status = Order.PaymentStatus.PAID
        if order.status == Order.Status.PENDING:
            order.status = Order.Status.CONFIRMED
        order.save()

        return Response({
            'message': 'Payment successful (simulated).',
            'payment': PaymentSerializer(payment).data
        })


class PaymentDetailView(APIView):
    """Get payment details for an order."""
    permission_classes = [permissions.IsAuthenticated]

    def get(self, request, order_id):
        try:
            payment = Payment.objects.get(order_id=order_id, order__customer=request.user)
        except Payment.DoesNotExist:
            return Response({'error': 'Payment not found.'}, status=status.HTTP_404_NOT_FOUND)

        return Response(PaymentSerializer(payment).data)
