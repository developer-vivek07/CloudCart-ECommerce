
package in.vk.controller;

import java.util.List;

import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import in.vk.dto.ReviewRequest;
import in.vk.dto.ReviewResponse;
import in.vk.service.ReviewService;

import jakarta.validation.Valid;

@RestController
@RequestMapping("/api/reviews")
public class ReviewController {

    private final ReviewService reviewService;

    public ReviewController(ReviewService reviewService) {
        this.reviewService = reviewService;
    }

    // 1. Add Review
    @PostMapping
    public ResponseEntity<ReviewResponse> addReview(
            @Valid @RequestBody ReviewRequest request) {

        ReviewResponse response = reviewService.addReview(request);

        return new ResponseEntity<>(response, HttpStatus.CREATED);
    }

    // 2. Get Reviews By Product
    @GetMapping("/product/{productId}")
    public ResponseEntity<List<ReviewResponse>> getReviewsByProduct(
            @PathVariable Long productId) {

        List<ReviewResponse> responses =
                reviewService.getReviewsByProduct(productId);

        return ResponseEntity.ok(responses);
    }

    // 3. Get Reviews By User
    @GetMapping("/user/{userId}")
    public ResponseEntity<List<ReviewResponse>> getReviewsByUser(
            @PathVariable Long userId) {

        List<ReviewResponse> responses =
                reviewService.getReviewsByUser(userId);

        return ResponseEntity.ok(responses);
    }

    // 4. Update Review
    @PutMapping("/{reviewId}")
    public ResponseEntity<ReviewResponse> updateReview(
            @PathVariable Long reviewId,
            @Valid @RequestBody ReviewRequest request) {

        ReviewResponse response =
                reviewService.updateReview(reviewId, request);

        return ResponseEntity.ok(response);
    }

    // 5. Delete Review
    @DeleteMapping("/{reviewId}")
    public ResponseEntity<String> deleteReview(
            @PathVariable Long reviewId) {

        reviewService.deleteReview(reviewId);

        return ResponseEntity.ok("Review deleted successfully");
    }

    // 6. Get Average Rating
    @GetMapping("/product/{productId}/rating")
    public ResponseEntity<Double> getAverageRating(
            @PathVariable Long productId) {

        Double averageRating =
                reviewService.getAverageRating(productId);

        return ResponseEntity.ok(averageRating);
    }
}
