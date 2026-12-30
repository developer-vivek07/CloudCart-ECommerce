package in.vk.dto;

import jakarta.validation.constraints.Max;
import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;

public class ReviewRequest 
{
	@NotNull(message="User ID is required")
	private Long userId;
	
	@NotNull(message="Product ID is required")
	private Long productId;
	
	@NotNull(message="Rating is required")
	@Min(value = 1, message="Rating must be at least 1")
	@Max(value = 5, message="Rating cannot br greather than 5")
	private Integer rating;
	
	@Size(max = 1000, message="comment can not excied 1000 charecters")
	private String comment;
	
	public ReviewRequest() {
		
	}
	
	public Long getUserId() {
		return userId;
	}
	public void setUserId(Long userId) {
		this.userId = userId;
	}
	public Long getProductId() {
		return productId;
	}
	public void setProductId(Long productId) {
		this.productId = productId;
	}
	public Integer getRating() {
		return rating;
	}
	public void setRating(Integer rating) {
		this.rating = rating;
	}
	public String getComment() {
		return comment;
	}
	public void setComment(String comment) {
		this.comment = comment;
	}
	
	
}
