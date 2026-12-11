
package in.vk.repository;

import org.springframework.data.jpa.repository.JpaRepository;
import in.vk.entity.User;

public interface UserRepository extends JpaRepository<User, Long> {

    // Find user by email
    User findByEmail(String email);

    // Check whether email already exists
    boolean existsByEmail(String email);
}
