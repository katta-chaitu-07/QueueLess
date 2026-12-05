package com.queueless.backend.service;

import com.queueless.backend.entity.User;
import com.queueless.backend.repository.UserRepository;

public class UserService {

    private UserRepository userRepository;

    public UserService(UserRepository userRepository)
    {
        this.userRepository = userRepository;
    }

    public User registerUser(User user)
    {
        return userRepository.save(user);
    }

}
