
package in.vk.repository;

import java.util.List;

import org.springframework.data.jpa.repository.JpaRepository;

import in.vk.entity.Order;

public interface OrderRepository extends JpaRepository<Order, Long> {

    List<Order> findByUserId(Long userId);

}
