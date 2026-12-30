
package in.vk.service;

import org.springframework.security.crypto.password.PasswordEncoder;
import java.util.List;
import org.springframework.stereotype.Service;

import in.vk.entity.User;
import in.vk.repository.UserRepository;

@Service
public class UserServiceImpl implements UserService {

    private final UserRepository userRepository;
    private final PasswordEncoder passwordEncoder;

    public UserServiceImpl(
            UserRepository userRepository,
            PasswordEncoder passwordEncoder) {

        this.userRepository = userRepository;
        this.passwordEncoder = passwordEncoder;
    }

    

@Override
public User registerUser(User user) {

    if (userRepository.existsByEmail(user.getEmail())) {
        throw new IllegalArgumentException(
                "Email already registered!");
    }

    // Always assign CUSTOMER role during public registration
    user.setRole("CUSTOMER");
    
 // Always activate newly registered account
    user.setActive(true);

    // Encrypt password before saving
    user.setPassword(
            passwordEncoder.encode(user.getPassword()));

    return userRepository.save(user);
}
@Override
public User getUserByEmail(String email) {

    return userRepository.findByEmail(email);
}

@Override
public User updateProfile(String email, String fullName) {

    if (fullName == null || fullName.trim().isEmpty()) {
        throw new IllegalArgumentException("Full name cannot be empty!");
    }

    User user = userRepository.findByEmail(email);

    if (user == null) {
        throw new RuntimeException("User not found!");
    }

    user.setFullName(fullName.trim());

    return userRepository.save(user);
}

@Override
public void changePassword(
        String email,
        String currentPassword,
        String newPassword,
        String confirmPassword) {

    User user = userRepository.findByEmail(email);

    if (user == null) {
        throw new RuntimeException("User not found!");
    }

    if (currentPassword == null ||
            !passwordEncoder.matches(currentPassword, user.getPassword())) {
        throw new IllegalArgumentException("Current password is incorrect!");
    }

    if (newPassword == null || newPassword.trim().isEmpty()) {
        throw new IllegalArgumentException("New password cannot be empty!");
    }

    if (newPassword.length() < 8) {
        throw new IllegalArgumentException(
                "New password must contain at least 8 characters!");
    }

    if (!newPassword.equals(confirmPassword)) {
        throw new IllegalArgumentException("Passwords do not match!");
    }

    if (passwordEncoder.matches(newPassword, user.getPassword())) {
        throw new IllegalArgumentException(
                "New password must be different from current password!");
    }

    user.setPassword(passwordEncoder.encode(newPassword));

    userRepository.save(user);
}

@Override
public List<User> getAllUsers() {
    return userRepository.findAll();
}

@Override
public User getUserById(Long id) {
    return userRepository.findById(id)
            .orElseThrow(() ->
                    new RuntimeException("User not found with ID: " + id));
}

@Override
public User updateUserStatus(Long id, boolean active) {

    User user = getUserById(id);

    user.setActive(active);

    return userRepository.save(user);
}

    
}
