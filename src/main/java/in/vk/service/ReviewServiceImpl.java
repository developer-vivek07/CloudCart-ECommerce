
package in.vk.service;

import java.time.LocalDateTime;
import java.util.ArrayList;
import java.util.List;

import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import in.vk.dto.ReviewRequest;
import in.vk.dto.ReviewResponse;
import in.vk.entity.Product;
import in.vk.entity.Review;
import in.vk.entity.User;
import in.vk.repository.ProductRepository;
import in.vk.repository.ReviewRepository;
import in.vk.repository.UserRepository;

@Service
@Transactional
public class ReviewServiceImpl implements ReviewService {

    private final ReviewRepository reviewRepository;
    private final UserRepository userRepository;
    private final ProductRepository productRepository;

    public ReviewServiceImpl(
            ReviewRepository reviewRepository,
            UserRepository userRepository,
            ProductRepository productRepository) {

        this.reviewRepository = reviewRepository;
        this.userRepository = userRepository;
        this.productRepository = productRepository;
    }

    // 1. Add Review
    @Override
    public ReviewResponse addReview(ReviewRequest request) {

        User user = userRepository.findById(request.getUserId())
                .orElseThrow(() -> new RuntimeException("User not found"));

        Product product = productRepository.findById(request.getProductId())
                .orElseThrow(() -> new RuntimeException("Product not found"));

        if (request.getRating() == null ||
                request.getRating() < 1 ||
                request.getRating() > 5) {

            throw new RuntimeException("Rating must be between 1 and 5");
        }

        boolean alreadyReviewed =
                reviewRepository.existsByUserIdAndProductId(
                        request.getUserId(),
                        request.getProductId());

        if (alreadyReviewed) {
            throw new RuntimeException(
                    "You have already reviewed this product");
        }

        Review review = new Review();

        review.setUser(user);
        review.setProduct(product);
        review.setRating(request.getRating());
        review.setComment(request.getComment());
        review.setReviewDate(LocalDateTime.now());

        Review savedReview = reviewRepository.save(review);

        return convertToReviewResponse(savedReview);
    }

    // 2. Get Reviews By Product
    @Override
    public List<ReviewResponse> getReviewsByProduct(Long productId) {

        List<Review> reviews =
                reviewRepository.findByProductId(productId);

        List<ReviewResponse> responses = new ArrayList<>();

        for (Review review : reviews) {
            responses.add(convertToReviewResponse(review));
        }

        return responses;
    }

    // 3. Get Reviews By User
    @Override
    public List<ReviewResponse> getReviewsByUser(Long userId) {

        List<Review> reviews =
                reviewRepository.findByUserId(userId);

        List<ReviewResponse> responses = new ArrayList<>();

        for (Review review : reviews) {
            responses.add(convertToReviewResponse(review));
        }

        return responses;
    }

    // 4. Update Review
    @Override
    public ReviewResponse updateReview(
            Long reviewId, ReviewRequest request) {

        Review review = reviewRepository.findById(reviewId)
                .orElseThrow(() -> new RuntimeException("Review not found"));

        if (request.getRating() == null ||
                request.getRating() < 1 ||
                request.getRating() > 5) {

            throw new RuntimeException("Rating must be between 1 and 5");
        }

        // Ensure the user owns this review
        if (!review.getUser().getId().equals(request.getUserId())) {
            throw new RuntimeException("You can update only your own review");
        }

        review.setRating(request.getRating());
        review.setComment(request.getComment());

        Review updatedReview = reviewRepository.save(review);

        return convertToReviewResponse(updatedReview);
    }

    // 5. Delete Review
    @Override
    public void deleteReview(Long reviewId) {

        Review review = reviewRepository.findById(reviewId)
                .orElseThrow(() -> new RuntimeException("Review not found"));

        reviewRepository.delete(review);
    }

    // 6. Calculate Average Rating
    @Override
    public Double getAverageRating(Long productId) {

        List<Review> reviews =
                reviewRepository.findByProductId(productId);

        if (reviews.isEmpty()) {
            return 0.0;
        }

        double totalRating = 0;

        for (Review review : reviews) {
            totalRating += review.getRating();
        }

        return totalRating / reviews.size();
    }

    // Common method: Convert Review Entity into ReviewResponse DTO
    private ReviewResponse convertToReviewResponse(Review review) {

        ReviewResponse response = new ReviewResponse();

        response.setReviewId(review.getId());
        response.setUserId(review.getUser().getId());
        response.setCustomerName(review.getUser().getFullName());
        response.setProductId(review.getProduct().getId());
        response.setRating(review.getRating());
        response.setComment(review.getComment());
        response.setReviewDate(review.getReviewDate());

        return response;
    }
}
