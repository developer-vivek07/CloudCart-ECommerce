
package in.vk.controller;

import java.util.List;
import java.util.Objects;

import org.springframework.http.HttpStatus;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.server.ResponseStatusException;

import in.vk.dto.OrderResponse;
import in.vk.entity.Order;
import in.vk.entity.User;
import in.vk.repository.UserRepository;
import in.vk.service.OrderService;

@RestController
@RequestMapping("/api/orders")
public class OrderController {

    private final OrderService orderService;
    private final UserRepository userRepository;

    public OrderController(OrderService orderService,
                           UserRepository userRepository) {
        this.orderService = orderService;
        this.userRepository = userRepository;
    }

    // Get currently logged-in user
    private User getCurrentUser(Authentication authentication) {
        User user = userRepository.findByEmail(authentication.getName());

        if (user == null) {
            throw new ResponseStatusException(
                HttpStatus.UNAUTHORIZED, "User not found");
        }

        return user;
    }

    // Check Admin role
    private boolean isAdmin(Authentication authentication) {
        return authentication.getAuthorities().stream()
                .anyMatch(authority ->
                    authority.getAuthority().equals("ROLE_ADMIN"));
    }

    // Place Order
    @PostMapping("/place")
    public OrderResponse placeOrder(
            @RequestParam Long userId,
            @RequestParam String shippingAddress,
            Authentication authentication) {

        User currentUser = getCurrentUser(authentication);

        if (!isAdmin(authentication)
                && !Objects.equals(currentUser.getId(), userId)) {
            throw new ResponseStatusException(
                HttpStatus.FORBIDDEN, "You cannot place order for another user");
        }

        Order order = orderService.placeOrder(userId, shippingAddress);

        return orderService.convertToOrderResponse(order);
    }

    // Get Order By ID
    @GetMapping("/{orderId}")
    public OrderResponse getOrderById(
            @PathVariable Long orderId,
            Authentication authentication) {

        Order order = orderService.getOrderById(orderId);

        if (!isAdmin(authentication)) {
            User currentUser = getCurrentUser(authentication);

            if (!Objects.equals(
                    order.getUser().getId(), currentUser.getId())) {
                throw new ResponseStatusException(
                    HttpStatus.FORBIDDEN, "Access denied");
            }
        }

        return orderService.convertToOrderResponse(order);
    }

    // Get Orders By User ID
    @GetMapping("/user/{userId}")
    public List<OrderResponse> getOrdersByUserId(
            @PathVariable Long userId,
            Authentication authentication) {

        User currentUser = getCurrentUser(authentication);

        if (!isAdmin(authentication)
                && !Objects.equals(currentUser.getId(), userId)) {
            throw new ResponseStatusException(
                HttpStatus.FORBIDDEN, "Access denied");
        }

        return orderService.getOrdersByUserId(userId).stream()
                .map(orderService::convertToOrderResponse)
                .toList();
    }

    // Admin: Get All Orders
    @GetMapping
    public List<OrderResponse> getAllOrders(
            Authentication authentication) {

        if (!isAdmin(authentication)) {
            throw new ResponseStatusException(
                HttpStatus.FORBIDDEN, "Admin access required");
        }

        return orderService.getAllOrders().stream()
                .map(orderService::convertToOrderResponse)
                .toList();
    }

    // Admin: Update Order Status
    @PutMapping("/{orderId}/status")
    public OrderResponse updateOrderStatus(
            @PathVariable Long orderId,
            @RequestParam String status,
            Authentication authentication) {

        if (!isAdmin(authentication)) {
            throw new ResponseStatusException(
                HttpStatus.FORBIDDEN, "Admin access required");
        }

        Order order = orderService.updateOrderStatus(orderId, status);

        return orderService.convertToOrderResponse(order);
    }

    // Cancel Order
    @DeleteMapping("/{orderId}")
    public String cancelOrder(
            @PathVariable Long orderId,
            Authentication authentication) {

        Order order = orderService.getOrderById(orderId);

        if (!isAdmin(authentication)) {
            User currentUser = getCurrentUser(authentication);

            if (!Objects.equals(
                    order.getUser().getId(), currentUser.getId())) {
                throw new ResponseStatusException(
                    HttpStatus.FORBIDDEN, "Access denied");
            }
        }

        orderService.cancelOrder(orderId);

        return "Order cancelled successfully";
    }
}
