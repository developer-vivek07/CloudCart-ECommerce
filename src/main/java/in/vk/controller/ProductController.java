
package in.vk.controller;

import java.math.BigDecimal;
import java.util.List;

import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Pageable;
import org.springframework.data.domain.Sort;
import org.springframework.web.bind.annotation.*;

import in.vk.entity.Product;
import in.vk.service.ProductService;

@RestController
@RequestMapping("/api/products")
public class ProductController {

    private final ProductService productService;

    public ProductController(ProductService productService) {
        this.productService = productService;
    }

    // Add Product
    @PostMapping
    public Product addProduct(@RequestBody Product product) {
        return productService.addProduct(product);
    }

    // Get All Products
    @GetMapping
    public List<Product> getAllProducts() {
        return productService.getAllProducts();
    }

    // Get Product By ID
    @GetMapping("/{id}")
    public Product getProductById(@PathVariable Long id) {
        return productService.getProductById(id);
    }

    // Update Product
    @PutMapping("/{id}")
    public Product updateProduct(
            @PathVariable Long id,
            @RequestBody Product product) {
        return productService.updateProduct(id, product);
    }

    // Delete Product
    @DeleteMapping("/{id}")
    public void deleteProduct(@PathVariable Long id) {
        productService.deleteProduct(id);
    }

 // Get Products By Category ID
 @GetMapping("/category/{categoryId}")
 public List<Product> getProductsByCategory(
         @PathVariable Long categoryId) {

     return productService.getProductsByCategory(categoryId);
 }

@GetMapping("/search")
public List<Product> searchProductsByName(
        @RequestParam String name) {

    return productService.searchProductsByName(name);
}

@GetMapping("/page")
public Page<Product> getProductsWithPagination(
        @RequestParam(defaultValue = "0") int page,
        @RequestParam(defaultValue = "10") int size) {

    Pageable pageable = PageRequest.of(page, size);

    return productService.getAllProductsPaginated(pageable);
}
 

@GetMapping("/sort")
public List<Product> sortProductsByPrice(
        @RequestParam(defaultValue = "asc") String direction) {

    Sort sort;

    if (direction.equalsIgnoreCase("desc")) {
        sort = Sort.by("price").descending();
    } else {
        sort = Sort.by("price").ascending();
    }

    return productService.sortProductsByPrice(sort);
}
@GetMapping("/filter")
public List<Product> filterProductsByPrice(
        @RequestParam BigDecimal minPrice,
        @RequestParam BigDecimal maxPrice) {

    return productService.filterProductsByPrice(minPrice, maxPrice);
}

}
