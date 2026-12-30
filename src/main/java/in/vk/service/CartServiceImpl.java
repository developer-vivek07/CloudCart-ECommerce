
package in.vk.service;

import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import in.vk.entity.Cart;
import in.vk.entity.CartItem;
import in.vk.entity.Product;
import in.vk.entity.User;

import in.vk.repository.CartRepository;
import in.vk.repository.CartItemRepository;
import in.vk.repository.ProductRepository;
import in.vk.repository.UserRepository;

import java.math.BigDecimal;
import java.util.List;
import java.util.stream.Collectors;

import in.vk.dto.CartResponse;
import in.vk.dto.CartItemResponse;

@Service
@Transactional
public class CartServiceImpl implements CartService {

    private final CartRepository cartRepository;
    private final CartItemRepository cartItemRepository;
    private final ProductRepository productRepository;
    private final UserRepository userRepository;

    public CartServiceImpl(
            CartRepository cartRepository,
            CartItemRepository cartItemRepository,
            ProductRepository productRepository,
            UserRepository userRepository) {

        this.cartRepository = cartRepository;
        this.cartItemRepository = cartItemRepository;
        this.productRepository = productRepository;
        this.userRepository = userRepository;
    }

    // Create cart
    @Override
    public Cart createCart(Long userId) {

        User user = userRepository.findById(userId)
                .orElseThrow(() ->
                    new RuntimeException("User not found"));

        if (cartRepository.findByUserId(userId).isPresent()) {
            throw new RuntimeException("Cart already exists");
        }

        Cart cart = new Cart();
        cart.setUser(user);

        return cartRepository.save(cart);
    }

    // Get cart
    @Override
    public Cart getCartByUserId(Long userId) {

        return cartRepository.findByUserId(userId)
                .orElseThrow(() ->
                    new RuntimeException("Cart not found"));
    }

    // Add product to cart
    @Override
    public Cart addProductToCart(
            Long userId, Long productId, Integer quantity) {

        if (quantity == null || quantity <= 0) {
            throw new RuntimeException("Quantity must be greater than zero");
        }

        Cart cart = cartRepository.findByUserId(userId)
                .orElseGet(() -> {
                    User user = userRepository.findById(userId)
                            .orElseThrow(() ->
                                new RuntimeException("User not found"));

                    Cart newCart = new Cart();
                    newCart.setUser(user);

                    return cartRepository.save(newCart);
                });

        Product product = productRepository.findById(productId)
                .orElseThrow(() ->
                    new RuntimeException("Product not found"));

        if (!product.isActive()) {
            throw new RuntimeException("Product is not available");
        }

        CartItem item = cartItemRepository
                .findByCartIdAndProductId(cart.getId(), productId)
                .orElse(new CartItem());

        int newQuantity = quantity;

        if (item.getId() != null) {
            newQuantity = item.getQuantity() + quantity;
        }

        if (newQuantity > product.getStock()) {
            throw new RuntimeException("Insufficient stock");
        }

        item.setCart(cart);
        item.setProduct(product);
        item.setQuantity(newQuantity);

        if (!cart.getCartItems().contains(item)) {
            cart.getCartItems().add(item);
        }

        cartItemRepository.save(item);

        return getCartByUserId(userId);
    }

    // Update quantity
    @Override
    public Cart updateProductQuantity(
            Long userId, Long productId, Integer quantity) {

        if (quantity == null || quantity <= 0) {
            throw new RuntimeException("Invalid quantity");
        }

        Cart cart = getCartByUserId(userId);

        CartItem item = cartItemRepository
                .findByCartIdAndProductId(cart.getId(), productId)
                .orElseThrow(() ->
                    new RuntimeException("Cart item not found"));

        if (quantity > item.getProduct().getStock()) {
            throw new RuntimeException("Insufficient stock");
        }

        item.setQuantity(quantity);
        cartItemRepository.save(item);

        return getCartByUserId(userId);
    }

    // Remove product
    @Override
    public void removeProductFromCart(Long userId, Long productId) {

        Cart cart = getCartByUserId(userId);

        CartItem item = cartItemRepository
                .findByCartIdAndProductId(cart.getId(), productId)
                .orElseThrow(() ->
                    new RuntimeException("Cart item not found"));

        cartItemRepository.delete(item);
    }

    // Clear cart
    @Override
    public void clearCart(Long userId) {

        Cart cart = getCartByUserId(userId);

        cart.getCartItems().clear();

        cartRepository.save(cart);
    }

public CartResponse convertToCartResponse(Cart cart) {

    List<CartItemResponse> items = cart.getCartItems()
            .stream()
            .map(item -> {

                BigDecimal price = item.getProduct().getPrice();

                BigDecimal subtotal = price.multiply(
                        BigDecimal.valueOf(item.getQuantity())
                );

                return new CartItemResponse(
                        item.getProduct().getId(),
                        item.getProduct().getName(),
                        price,
                        item.getQuantity(),
                        subtotal
                );
            })
            .collect(Collectors.toList());

    return new CartResponse(
            cart.getId(),
            cart.getUser().getId(),
            cart.getUser().getFullName(),
            cart.getUser().getEmail(),
            items
    );
}

}
