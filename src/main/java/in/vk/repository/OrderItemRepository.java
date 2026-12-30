
package in.vk.repository;

import java.util.List;

import org.springframework.data.jpa.repository.JpaRepository;

import in.vk.entity.OrderItem;

public interface OrderItemRepository
        extends JpaRepository<OrderItem, Long> {

    List<OrderItem> findByOrderId(Long orderId);

}
