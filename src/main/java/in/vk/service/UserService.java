package in.vk.service;

import in.vk.entity.User;

public interface UserService {
	User registerUser(User user);
	
	User getUserByEmail(String Email);
}
