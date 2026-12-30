
package in.vk.service;

import java.math.BigDecimal;
import java.time.LocalDateTime;

import org.json.JSONObject;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import com.razorpay.RazorpayClient;
import com.razorpay.Utils;

import in.vk.entity.Cart;
import in.vk.entity.Order;
import in.vk.entity.OrderItem;
import in.vk.entity.Payment;
import in.vk.entity.Product;

import in.vk.repository.CartRepository;
import in.vk.repository.OrderRepository;
import in.vk.repository.PaymentRepository;
import in.vk.dto.PaymentCheckoutResponse;

@Service
public class PaymentServiceImpl implements PaymentService {

    private final PaymentRepository paymentRepository;
    private final OrderRepository orderRepository;
    private final CartRepository cartRepository;
    private final RazorpayClient razorpayClient;

    @Value("${razorpay.key.secret}")
    private String keySecret;
    
    @Value("${razorpay.key.id}")
    private String keyId;
    

    public PaymentServiceImpl(
            PaymentRepository paymentRepository,
            OrderRepository orderRepository,
            CartRepository cartRepository,
            RazorpayClient razorpayClient) {

        this.paymentRepository = paymentRepository;
        this.orderRepository = orderRepository;
        this.cartRepository = cartRepository;
        this.razorpayClient = razorpayClient;
    }
    
    @Override
    public PaymentCheckoutResponse getCheckoutDetails(Long orderId) {

        Payment payment = paymentRepository.findByOrderId(orderId)
                .orElseThrow(() ->
                        new RuntimeException("Payment not found"));

        if (!"PENDING".equals(payment.getPaymentStatus())) {
            throw new RuntimeException("Payment is not pending");
        }

        
        if (payment.getRazorpayOrderId() == null) {
            throw new RuntimeException("Razorpay order ID not found");
        }
        
        BigDecimal amountInPaise = payment.getAmount()
                .multiply(BigDecimal.valueOf(100))
                .setScale(0, java.math.RoundingMode.UNNECESSARY);

        return new PaymentCheckoutResponse(
                payment.getId(),
                orderId,
                amountInPaise,
                "INR",
                payment.getRazorpayOrderId(),
                keyId
        );
    }

    // Create Razorpay Payment
    @Override
    @Transactional
    public Payment createPayment(Long orderId) {

        try {

            Order order = orderRepository.findById(orderId)
                    .orElseThrow(() ->
                            new RuntimeException("Order not found"));

            if (!"PENDING".equals(order.getOrderStatus())) {
                throw new RuntimeException(
                        "Order is not available for payment");
            }

            Payment payment = paymentRepository
                    .findByOrderId(orderId)
                    .orElse(new Payment());

            if ("SUCCESS".equals(payment.getPaymentStatus())) {
                throw new RuntimeException("Payment already completed");
            }

            if ("PENDING".equals(payment.getPaymentStatus())
                    && payment.getRazorpayOrderId() != null) {
                return payment;
            }

            BigDecimal amount = order.getTotalAmount();

            long amountInPaise = amount
                    .multiply(BigDecimal.valueOf(100))
                    .longValueExact();

            JSONObject options = new JSONObject();

            options.put("amount", amountInPaise);
            options.put("currency", "INR");
            options.put("receipt", "order_" + orderId);

            com.razorpay.Order razorpayOrder =
                    razorpayClient.orders.create(options);

            payment.setOrder(order);
            payment.setAmount(amount);
            payment.setPaymentMethod("RAZORPAY");
            payment.setPaymentStatus("PENDING");
            payment.setRazorpayOrderId(
                    razorpayOrder.get("id").toString());

            return paymentRepository.save(payment);

        } catch (Exception e) {
            throw new RuntimeException(
                    "Unable to create Razorpay payment: "
                            + e.getMessage());
        }
    }

    // Verify Razorpay Payment
    @Override
    @Transactional
    public Payment verifyPayment(
            String razorpayOrderId,
            String razorpayPaymentId,
            String razorpaySignature) {

        try {

            Payment payment = paymentRepository
                    .findByRazorpayOrderId(razorpayOrderId)
                    .orElseThrow(() ->
                            new RuntimeException(
                                    "Payment record not found"));

            if ("SUCCESS".equals(payment.getPaymentStatus())) {
                return payment;
            }

            boolean isValid = Utils.verifySignature(
                    razorpayOrderId + "|" + razorpayPaymentId,
                    razorpaySignature,
                    keySecret
            );

            if (!isValid) {
                throw new RuntimeException(
                        "Invalid payment signature");
            }

            Order order = payment.getOrder();

            if (!"PENDING".equals(order.getOrderStatus())) {
                throw new RuntimeException(
                        "Order cannot be confirmed");
            }

            // Check stock again before reducing it
            for (OrderItem item : order.getOrderItems()) {

                Product product = item.getProduct();

                if (!product.isActive()
                        || product.getStock() < item.getQuantity()) {

                    throw new RuntimeException(
                            "Product unavailable: "
                                    + product.getName());
                }
            }

            // Reduce stock after successful verification
            for (OrderItem item : order.getOrderItems()) {

                Product product = item.getProduct();

                product.setStock(
                        product.getStock() - item.getQuantity());
            }

            // Clear customer's cart
            Cart cart = cartRepository.findByUserId(
                    order.getUser().getId()).orElse(null);

            if (cart != null) {
                cart.getCartItems().clear();
                cartRepository.save(cart);
            }

            payment.setRazorpayPaymentId(razorpayPaymentId);
            payment.setPaymentStatus("SUCCESS");
            payment.setPaymentDate(LocalDateTime.now());

            order.setOrderStatus("CONFIRMED");

            orderRepository.save(order);

            return paymentRepository.save(payment);

        } catch (Exception e) {
            throw new RuntimeException(
                    "Payment verification failed: "
                            + e.getMessage());
        }
    }

    // Get Payment By Order ID
    @Override
    public Payment getPaymentByOrderId(Long orderId) {

        return paymentRepository.findByOrderId(orderId)
                .orElseThrow(() ->
                        new RuntimeException(
                                "Payment not found for this order"));
    }
}
