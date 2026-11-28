package com.rh.gestionrh.controller;

import com.rh.gestionrh.model.Notification;
import com.rh.gestionrh.service.CurrentUserService;
import com.rh.gestionrh.service.NotificationService;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;
import java.util.List;

@RestController
@RequestMapping("/api/notifications")
@RequiredArgsConstructor
public class NotificationController {
    private final NotificationService notificationService;
    private final CurrentUserService currentUserService;

    @GetMapping("/mes-notifications")
    @PreAuthorize("isAuthenticated()")
    public List<Notification> getMesNotifications() {
        return notificationService.getNonLues(currentUserService.getCurrentUserId());
    }

    @PutMapping("/{id}/lu")
    @PreAuthorize("isAuthenticated()")
    public ResponseEntity<Void> marquerLue(@PathVariable Long id) {
        notificationService.marquerCommeLue(id);
        return ResponseEntity.ok().build();
    }
}