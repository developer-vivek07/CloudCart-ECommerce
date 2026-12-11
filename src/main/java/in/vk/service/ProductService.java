
package in.vk.service;

import java.math.BigDecimal;
import java.util.List;

import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.domain.Sort;

import in.vk.entity.Product;

public interface ProductService {

    Product addProduct(Product product);

    List<Product> getAllProducts();

    Product getProductById(Long id);

    Product updateProduct(Long id, Product product);

    void deleteProduct(Long id);

    // Search products by category ID
    List<Product> getProductsByCategory(Long categoryId);
 // Search products by name
    List<Product> searchProductsByName(String name);
    
    Page<Product> getAllProductsPaginated(Pageable pageable);
    
    List<Product> sortProductsByPrice(Sort sort);
    
    List<Product> filterProductsByPrice(BigDecimal minPrice, BigDecimal maxPrice);
    
}
