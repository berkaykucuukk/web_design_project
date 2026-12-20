package com.atelier.backend.controller;

import com.atelier.backend.dto.UserSyncRequestDTO;
import com.atelier.backend.entity.User;
import com.atelier.backend.service.UserService;
import jakarta.validation.Valid;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/users")
@CrossOrigin(origins = {"http://localhost:3000", "http://localhost:5173"})
public class UserController {

    private final UserService userService;

    public UserController(UserService userService) {
        this.userService = userService;
    }

    @PostMapping("/sync")
    public User syncUser(@Valid @RequestBody UserSyncRequestDTO request) {
        return userService.syncUser(request);
    }
}