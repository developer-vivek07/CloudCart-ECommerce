
package in.vk.service;

import java.util.List;

import in.vk.entity.Order;
import in.vk.dto.OrderResponse;

public interface OrderService {

    // Place a new order
    Order placeOrder(Long userId, String shippingAddress);

    // Get order by ID
    Order getOrderById(Long orderId);

    // Get all orders of a particular user
    List<Order> getOrdersByUserId(Long userId);

    // Get all orders
    List<Order> getAllOrders();

    // Update order status
    Order updateOrderStatus(Long orderId, String status);

    // Cancel order
    void cancelOrder(Long orderId);
    
    OrderResponse convertToOrderResponse(Order order);
}
