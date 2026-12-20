package com.atelier.backend.service;

import com.atelier.backend.dto.UserSyncRequestDTO;
import com.atelier.backend.entity.User;
import com.atelier.backend.repository.UserRepository;
import org.springframework.stereotype.Service;

@Service
public class UserService {

    private final UserRepository userRepository;

    public UserService(UserRepository userRepository) {
        this.userRepository = userRepository;
    }

    public User syncUser(UserSyncRequestDTO request) {
        return userRepository.findByEmail(request.getEmail())
                .orElseGet(() -> {
                    User newUser = new User();
                    newUser.setEmail(request.getEmail());
                    newUser.setFullName(request.getFullName());
                    newUser.setFirebaseUid(request.getFirebaseUid());
                    newUser.setRole("USER"); // Varsayılan müşteri rolü
                    return userRepository.save(newUser);
                });
    }
}