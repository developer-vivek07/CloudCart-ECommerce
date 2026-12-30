																		
package in.vk.service;

import java.math.BigDecimal;
import java.time.LocalDateTime;
import java.util.List;

import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import in.vk.entity.Cart;
import in.vk.entity.CartItem;
import in.vk.entity.Order;
import in.vk.entity.OrderItem;
import in.vk.entity.Product;
import in.vk.repository.CartRepository;
import in.vk.repository.OrderRepository;

import in.vk.dto.OrderResponse;
import in.vk.dto.OrderItemResponse;
@Service
public class OrderServiceImpl implements OrderService {

    private final OrderRepository orderRepository;
    private final CartRepository cartRepository;

    public OrderServiceImpl(
            OrderRepository orderRepository,
            CartRepository cartRepository) {

        this.orderRepository = orderRepository;
        this.cartRepository = cartRepository;
    }

    // Place Order 

@Override
@Transactional
public Order placeOrder(Long userId, String shippingAddress) {

    Cart cart = cartRepository.findByUserId(userId)
            .orElseThrow(() -> new RuntimeException("Cart not found"));

    if (cart.getCartItems().isEmpty()) {
        throw new RuntimeException("Cart is empty");
    }

    Order order = new Order();

    order.setUser(cart.getUser());
    order.setOrderDate(LocalDateTime.now());
    order.setOrderStatus("PENDING");
    order.setShippingAddress(shippingAddress);

    BigDecimal totalAmount = BigDecimal.ZERO;

    for (CartItem cartItem : cart.getCartItems()) {

        Product product = cartItem.getProduct();

        if (!product.isActive()) {
            throw new RuntimeException(
                    product.getName() + " is not available");
        }

        if (product.getStock() < cartItem.getQuantity()) {
            throw new RuntimeException(
                    "Insufficient stock for " + product.getName());
        }

        OrderItem orderItem = new OrderItem();

        orderItem.setProduct(product);
        orderItem.setQuantity(cartItem.getQuantity());
        orderItem.setPrice(product.getPrice());
        orderItem.setOrder(order);

        order.getOrderItems().add(orderItem);

        BigDecimal subtotal = product.getPrice()
                .multiply(BigDecimal.valueOf(cartItem.getQuantity()));

        totalAmount = totalAmount.add(subtotal);
    }

    order.setTotalAmount(totalAmount);

    return orderRepository.save(order);
}


    // Get Order By ID
    @Override
    public Order getOrderById(Long orderId) {

        return orderRepository.findById(orderId)
                .orElseThrow(() ->
                        new RuntimeException("Order not found"));
    }

    // Get User Orders
    @Override
    public List<Order> getOrdersByUserId(Long userId) {

        return orderRepository.findByUserId(userId);
    }

    // Get All Orders
    @Override
    public List<Order> getAllOrders() {

        return orderRepository.findAll();
    }

    // Update Order Status
    @Override
    @Transactional
    public Order updateOrderStatus(Long orderId, String status) {

        Order order = getOrderById(orderId);
        
        String currentStatus = order.getOrderStatus();
        
        if(status == null || status.isBlank()) {
        	throw new RuntimeException("Order Status cannot be empty");
        }
        String newStatus = status.trim().toUpperCase();
        
        List<String>allowedStatuses = List.of(
        		"PENDING",
        		"CONFIRMED",
        		"SHIPPED",
        		"DELIVERED", 
        		"CANCELLED"
        		);
        if(!allowedStatuses.contains(newStatus)) {
        	throw new RuntimeException(
        			"Invalid order status : " + newStatus
        			);
        }
        boolean validTransition = false;
        
        
        if("PENDING".equals(currentStatus) && "CONFIRMED".equals(newStatus)) {
        	validTransition = true;
        }
        else if("CONFIRMED".equals(currentStatus) && "SHIPPED".equals(newStatus)) {
        	validTransition = true;
        }
        else if("SHIPPED".equals(currentStatus) && "DELIVERED".equals(newStatus)){
        	validTransition = true;
        }
        if(!validTransition) {
        	throw new RuntimeException(
        			"Invalid Order  status transaction : " 
        			+ currentStatus + "to" + newStatus
        			);
        }
       
        order.setOrderStatus(newStatus);

        return orderRepository.save(order);
        		
    }

    // Cancel Order

@Override
@Transactional
public void cancelOrder(Long orderId) {

    Order order = getOrderById(orderId);

    if (!"PENDING".equals(order.getOrderStatus())) {
        throw new RuntimeException(
                "Only pending orders can be cancelled");
    }

    // No stock restoration required.
    // Stock was not reduced during order creation.

    order.setOrderStatus("CANCELLED");

    orderRepository.save(order);
}

    
    @Override
    public OrderResponse convertToOrderResponse(Order order) {

        List<OrderItemResponse> items = order.getOrderItems()
                .stream()
                .map(item -> {
                    BigDecimal subtotal = item.getPrice()
                            .multiply(BigDecimal.valueOf(item.getQuantity()));

                    return new OrderItemResponse(
                            item.getProduct().getId(),
                            item.getProduct().getName(),
                            item.getQuantity(),
                            item.getPrice(),
                            subtotal
                    );
                })
                .toList();

        return new OrderResponse(
                order.getId(),
                order.getUser().getId(),
                order.getUser().getFullName(),
                order.getUser().getEmail(),
                order.getOrderDate(),
                order.getTotalAmount(),
                order.getOrderStatus(),
                order.getShippingAddress(),
                items
        );
    }
}
