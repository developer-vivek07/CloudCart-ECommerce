package in.vk.service;

import in.vk.entity.Cart;
import in.vk.dto.CartResponse;

public interface CartService {

    Cart createCart(Long userId);

    Cart getCartByUserId(Long userId);

    Cart addProductToCart(Long userId, Long productId, Integer quantity);

    Cart updateProductQuantity(Long userId, Long productId, Integer quantity);

    void removeProductFromCart(Long userId, Long productId);

    void clearCart(Long userId);
    
    CartResponse convertToCartResponse(Cart cart);	
}