package in.vk.service;

import java.math.BigDecimal;
import java.util.List;

import org.springframework.stereotype.Service;

import in.vk.dto.AdminDashboardResponse;
import in.vk.entity.Order;
import in.vk.repository.UserRepository;
import in.vk.repository.ProductRepository;
import in.vk.repository.CategoryRepository;
import in.vk.repository.OrderRepository;

@Service
public class AdminDashboardServiceImpl implements AdminDashboardService {

    private final UserRepository userRepository;
    private final ProductRepository productRepository;
    private final CategoryRepository categoryRepository;
    private final OrderRepository orderRepository;

    public AdminDashboardServiceImpl(
            UserRepository userRepository,
            ProductRepository productRepository,
            CategoryRepository categoryRepository,
            OrderRepository orderRepository) {

        this.userRepository = userRepository;
        this.productRepository = productRepository;
        this.categoryRepository = categoryRepository;
        this.orderRepository = orderRepository;
    }

    @Override
    public AdminDashboardResponse getDashboardData() {

        List<Order> orders = orderRepository.findAll();

        AdminDashboardResponse response = new AdminDashboardResponse();

        response.setTotalUsers(userRepository.count());
        response.setTotalProducts(productRepository.count());
        response.setTotalCategories(categoryRepository.count());
        response.setTotalOrders(orders.size());

        response.setPendingOrders(
            orders.stream()
                .filter(o -> "PENDING".equalsIgnoreCase(o.getOrderStatus()))
                .count()
        );

        response.setConfirmedOrders(
            orders.stream()
                .filter(o -> "CONFIRMED".equalsIgnoreCase(o.getOrderStatus()))
                .count()
        );

        response.setShippedOrders(
            orders.stream()
                .filter(o -> "SHIPPED".equalsIgnoreCase(o.getOrderStatus()))
                .count()
        );

        response.setDeliveredOrders(
            orders.stream()
                .filter(o -> "DELIVERED".equalsIgnoreCase(o.getOrderStatus()))
                .count()
        );

        response.setCancelledOrders(
            orders.stream()
                .filter(o -> "CANCELLED".equalsIgnoreCase(o.getOrderStatus()))
                .count()
        );

        BigDecimal totalRevenue = orders.stream()
            .filter(o -> "DELIVERED".equalsIgnoreCase(o.getOrderStatus()))
            .map(Order::getTotalAmount)
            .filter(amount -> amount != null)
            .reduce(BigDecimal.ZERO, BigDecimal::add);

        response.setTotalRevenue(totalRevenue);

        return response;
    }
}