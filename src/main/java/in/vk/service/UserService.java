package in.vk.service;

import in.vk.entity.User;
import java.util.List;

public interface UserService {
	User registerUser(User user);
	
	User getUserByEmail(String Email);
	User updateProfile(String email, String fullName);
	void changePassword(
		    String email,
		    String currentPassword,
		    String newPassword,
		    String confirmPassword
		);
	
	// Admin: Get all users
	List<User> getAllUsers();

	// Admin: Get user by ID
	User getUserById(Long id);

	// Admin: Activate or deactivate user
	User updateUserStatus(Long id, boolean active);
}
