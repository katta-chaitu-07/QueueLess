
package com.queueless.backend.controller;

import com.queueless.backend.service.EmailService;

import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/test-email")
public class EmailTestController {

    private final EmailService emailService;

    public EmailTestController(EmailService emailService) {
        this.emailService = emailService;
    }

    @PostMapping
    public ResponseEntity<String> sendTestEmail(
            @RequestParam String to
    ) {

        emailService.sendEmail(
                to,
                "QueueLess Test Email",
                """
                Hello!

                Congratulations!

                Your QueueLess email notification system is working successfully.

                You will receive important updates about:
                - Appointment confirmations
                - Appointment rejections
                - Queue updates
                - Service request updates

                Thank you for using QueueLess!
                """
        );

        return ResponseEntity.ok(
                "Test email sent successfully"
        );
    }
}
