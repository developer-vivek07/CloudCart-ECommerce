
package in.vk.security;

import org.springframework.security.core.authority.SimpleGrantedAuthority;

import org.springframework.security.core.userdetails.UserDetails;
import org.springframework.security.core.userdetails.UserDetailsService;
import org.springframework.security.core.userdetails.UsernameNotFoundException;
import org.springframework.stereotype.Service;

import in.vk.entity.User;
import in.vk.repository.UserRepository;

@Service
public class CustomUserDetailsService implements UserDetailsService {

    private final UserRepository userRepository;

    public CustomUserDetailsService(UserRepository userRepository) {
        this.userRepository = userRepository;
    }

    @Override
    public UserDetails loadUserByUsername(String email)
            throws UsernameNotFoundException {

        // Find user by email
        User user = userRepository.findByEmail(email);

        // Check whether user exists
        if (user == null) {
            throw new UsernameNotFoundException("User not found");
        }

        // Get user's role
        String role = user.getRole();

        if (!role.startsWith("ROLE_")) {
            role = "ROLE_" + role;
        }

        // Return Spring Security user details

return new org.springframework.security.core.userdetails.User(
        user.getEmail(),
        user.getPassword(),
        user.isActive(),  // enabled
        true,             // accountNonExpired
        true,             // credentialsNonExpired
        true,             // accountNonLocked
        java.util.List.of(
            new SimpleGrantedAuthority(role)
        )
);
    }
}
