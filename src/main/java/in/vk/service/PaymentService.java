
package in.vk.service;

import in.vk.dto.PaymentCheckoutResponse;
import in.vk.entity.Payment;

public interface PaymentService {

    Payment createPayment(Long orderId);

    Payment verifyPayment(
            String razorpayOrderId,
            String razorpayPaymentId,
            String razorpaySignature
    );

    Payment getPaymentByOrderId(Long orderId);

    PaymentCheckoutResponse getCheckoutDetails(Long orderId);
}
