package in.vk.repository;

import java.util.Optional;

import org.springframework.data.jpa.repository.JpaRepository;

import in.vk.entity.Cart;

public interface CartRepository extends JpaRepository<Cart, Long> {

    Optional<Cart> findByUserId(Long userId);

}