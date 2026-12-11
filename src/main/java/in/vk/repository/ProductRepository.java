
package in.vk.repository;

import java.math.BigDecimal;
import java.util.List;
import org.springframework.data.jpa.repository.JpaRepository;
import in.vk.entity.Product;

public interface ProductRepository extends JpaRepository<Product, Long> {

	 List<Product> findByCategoryId(Long categoryId);
	 
	 List<Product> findByNameContainingIgnoreCase(String name);
	 
	 List<Product> findByPriceBetween(BigDecimal minPrice, BigDecimal maxPrice);
}
