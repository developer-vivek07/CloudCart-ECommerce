package in.vk.controller;

import java.util.LinkedHashMap;
import java.util.Map;

import org.springframework.beans.factory.annotation.Value;
import org.springframework.web.bind.annotation.*;
import org.springframework.http.ResponseEntity;
import in.vk.dto.PaymentCheckoutResponse;

import in.vk.entity.Payment;
import in.vk.service.PaymentService;

@RestController
@RequestMapping("/api/payments")
public class PaymentController {

    private final PaymentService paymentService;

    @Value("${razorpay.key.id}")
    private String razorpayKeyId;

    public PaymentController(PaymentService paymentService) {
        this.paymentService = paymentService;
    }

    // 1. Create Razorpay Order
    @PostMapping("/create/{orderId}")
    public Map<String, Object> createPayment(
            @PathVariable Long orderId) {

        Payment payment = paymentService.createPayment(orderId);

        Map<String, Object> response = new LinkedHashMap<>();

        response.put("keyId", razorpayKeyId);
        response.put("razorpayOrderId", payment.getRazorpayOrderId());
        response.put("amount", payment.getAmount()
                .multiply(java.math.BigDecimal.valueOf(100))
                .longValue());
        response.put("currency", "INR");
        response.put("paymentStatus", payment.getPaymentStatus());

        return response;
    }

    // 2. Verify Razorpay Payment
    @PostMapping("/verify")
    public Map<String, Object> verifyPayment(
            @RequestBody Map<String, String> request) {

        String razorpayOrderId = request.get("razorpay_order_id");
        String razorpayPaymentId = request.get("razorpay_payment_id");
        String razorpaySignature = request.get("razorpay_signature");

        Payment payment = paymentService.verifyPayment(
                razorpayOrderId,
                razorpayPaymentId,
                razorpaySignature
        );

        Map<String, Object> response = new LinkedHashMap<>();

        response.put("paymentId", payment.getId());
        response.put("paymentStatus", payment.getPaymentStatus());
        response.put("razorpayPaymentId", payment.getRazorpayPaymentId());
        response.put("message", "Payment verified successfully");

        return response;
    }

    // 3. Get Payment By Order ID
    @GetMapping("/order/{orderId}")
    public Map<String, Object> getPayment(
            @PathVariable Long orderId) {

        Payment payment = paymentService.getPaymentByOrderId(orderId);

        Map<String, Object> response = new LinkedHashMap<>();

        response.put("paymentId", payment.getId());
        response.put("orderId", payment.getOrder().getId());
        response.put("amount", payment.getAmount());
        response.put("paymentMethod", payment.getPaymentMethod());
        response.put("paymentStatus", payment.getPaymentStatus());
        response.put("razorpayOrderId", payment.getRazorpayOrderId());
        response.put("razorpayPaymentId", payment.getRazorpayPaymentId());
        response.put("paymentDate", payment.getPaymentDate());

        return response;
        
        
        
    }
 // Get Razorpay Checkout Details
    @GetMapping("/checkout/{orderId}")
    public ResponseEntity<PaymentCheckoutResponse> getCheckoutDetails(
            @PathVariable Long orderId) {

        PaymentCheckoutResponse response =
                paymentService.getCheckoutDetails(orderId);

        return ResponseEntity.ok(response);
    }
    
}