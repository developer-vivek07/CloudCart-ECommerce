
package in.vk.controller;

import org.springframework.web.bind.annotation.*;

import in.vk.dto.CartResponse;
import in.vk.entity.Cart;
import in.vk.service.CartService;

@RestController
@RequestMapping("/api/cart")
public class CartController {

    private final CartService cartService;

    public CartController(CartService cartService) {
        this.cartService = cartService;
    }

    @PostMapping("/create/{userId}")
    public CartResponse createCart(@PathVariable Long userId) {
        Cart cart = cartService.createCart(userId);
        return cartService.convertToCartResponse(cart);
    }

    @GetMapping("/{userId}")
    public CartResponse getCart(@PathVariable Long userId) {
        Cart cart = cartService.getCartByUserId(userId);
        return cartService.convertToCartResponse(cart);
    }

    @PostMapping("/add")
    public CartResponse addProduct(
            @RequestParam Long userId,
            @RequestParam Long productId,
            @RequestParam Integer quantity) {

        Cart cart = cartService.addProductToCart(userId, productId, quantity);
        return cartService.convertToCartResponse(cart);
    }

    @PutMapping("/update")
    public CartResponse updateQuantity(
            @RequestParam Long userId,
            @RequestParam Long productId,
            @RequestParam Integer quantity) {

        Cart cart = cartService.updateProductQuantity(userId, productId, quantity);
        return cartService.convertToCartResponse(cart);
    }

    @DeleteMapping("/remove")
    public String removeProduct(
            @RequestParam Long userId,
            @RequestParam Long productId) {

        cartService.removeProductFromCart(userId, productId);
        return "Product removed from cart successfully";
    }

    @DeleteMapping("/clear/{userId}")
    public String clearCart(@PathVariable Long userId) {
        cartService.clearCart(userId);
        return "Cart cleared successfully";
    }
}
