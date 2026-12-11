
package in.vk.service;

import java.util.List;

import java.math.BigDecimal;

import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.domain.Sort;
import org.springframework.stereotype.Service;

import in.vk.entity.Product;
import in.vk.entity.Category;

import in.vk.repository.ProductRepository;
import in.vk.repository.CategoryRepository;

@Service
public class ProductServiceImpl implements ProductService {

    private final ProductRepository productRepository;
    private final CategoryRepository categoryRepository;

    // Constructor
    public ProductServiceImpl(ProductRepository productRepository,
                              CategoryRepository categoryRepository) {

        this.productRepository = productRepository;
        this.categoryRepository = categoryRepository;
    }

    // Add Product
    @Override
    public Product addProduct(Product product) {

        // Check whether category is provided
        if (product.getCategory() == null ||
            product.getCategory().getId() == null) {

            throw new RuntimeException("Category ID is required");
        }

        // Get Category ID
        Long categoryId = product.getCategory().getId();

        // Check whether category exists in database
        Category category = categoryRepository.findById(categoryId)
                .orElseThrow(() ->
                    new RuntimeException("Category not found with ID: " + categoryId));

        // Set the existing category in product
        product.setCategory(category);

        // Save product
        return productRepository.save(product);
    }

    // Get All Products
    @Override
    public List<Product> getAllProducts() {
        return productRepository.findAll();
    }

    // Get Product By ID
    @Override
    public Product getProductById(Long id) {
        return productRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Product not found"));
    }

    // Update Product

@Override
public Product updateProduct(Long id, Product product) {

    // Find existing product
    Product existingProduct = getProductById(id);

    existingProduct.setName(product.getName());
    existingProduct.setDescription(product.getDescription());
    existingProduct.setPrice(product.getPrice());
    existingProduct.setStock(product.getStock());
    existingProduct.setImageUrl(product.getImageUrl());
    existingProduct.setActive(product.isActive());

    // Check category
    if (product.getCategory() != null &&
        product.getCategory().getId() != null) {

        Long categoryId = product.getCategory().getId();

        Category category = categoryRepository.findById(categoryId)
                .orElseThrow(() ->
                    new RuntimeException("Category not found with ID: " + categoryId));

        existingProduct.setCategory(category);
    }

    return productRepository.save(existingProduct);
}


    // Delete Product
    @Override
    public void deleteProduct(Long id) {

        Product existingProduct = getProductById(id);

        productRepository.delete(existingProduct);
    }
 // Get Products By Category
    @Override
    public List<Product> getProductsByCategory(Long categoryId) {

        return productRepository.findByCategoryId(categoryId);

    }
 // Search Products By Name
    @Override
    public List<Product> searchProductsByName(String name) {

        return productRepository.findByNameContainingIgnoreCase(name);

    }

@Override
public Page<Product> getAllProductsPaginated(Pageable pageable) {

    return productRepository.findAll(pageable);

    }

@Override
public List<Product> sortProductsByPrice(Sort sort) {

    return productRepository.findAll(sort);

}


@Override
public List<Product> filterProductsByPrice(BigDecimal minPrice, BigDecimal maxPrice) {
    if (minPrice.compareTo(maxPrice) > 0) {
        throw new RuntimeException("Minimum price cannot be greater than maximum price");
    }

    return productRepository.findByPriceBetween(minPrice, maxPrice);
}
}
