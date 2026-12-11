
package in.vk.dto;

import java.util.List;

public class CartResponse {

    private Long cartId;
    private Long userId;
    private String userName;
    private String email;
    private List<CartItemResponse> items;

    public CartResponse() {
    }

    public CartResponse(Long cartId, Long userId,
                        String userName, String email,
                        List<CartItemResponse> items) {
        this.cartId = cartId;
        this.userId = userId;
        this.userName = userName;
        this.email = email;
        this.items = items;
    }

    public Long getCartId() {
        return cartId;
    }

    public void setCartId(Long cartId) {
        this.cartId = cartId;
    }

    public Long getUserId() {
        return userId;
    }

    public void setUserId(Long userId) {
        this.userId = userId;
    }

    public String getUserName() {
        return userName;
    }

    public void setUserName(String userName) {
        this.userName = userName;
    }

    public String getEmail() {
        return email;
    }

    public void setEmail(String email) {
        this.email = email;
    }

    public List<CartItemResponse> getItems() {
        return items;
    }

    public void setItems(List<CartItemResponse> items) {
        this.items = items;
    }
}
