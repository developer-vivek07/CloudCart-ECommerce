package in.vk.service;

import java.util.List;

import in.vk.dto.ReviewRequest;
import in.vk.dto.ReviewResponse;

public interface ReviewService {

    ReviewResponse addReview(ReviewRequest request);

    List<ReviewResponse> getReviewsByProduct(Long productId);

    List<ReviewResponse> getReviewsByUser(Long userId);

    ReviewResponse updateReview(Long reviewId, ReviewRequest request);

    void deleteReview(Long reviewId);

    Double getAverageRating(Long productId);
}