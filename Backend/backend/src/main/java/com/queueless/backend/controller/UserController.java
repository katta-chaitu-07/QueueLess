package com.queueless.backend.controller;

import com.queueless.backend.dto.RegisterUserRequest;
import com.queueless.backend.entity.User;
import com.queueless.backend.service.UserService;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;


@RestController
@RequestMapping("/api/users")
public class UserController{

    private final UserService userService;

    public UserController(UserService userService)
    {
        this.userService = userService;
    }

    @PostMapping("/register")
    public User Register(@RequestBody RegisterUserRequest request)
    {
        return userService.registerUser(request);
    }


}
