package com.rh.gestionrh.controller;

import com.rh.gestionrh.dto.AuthRequestDTO;
import com.rh.gestionrh.dto.AuthResponseDTO;
import com.rh.gestionrh.dto.ChangePasswordRequestDTO;
import com.rh.gestionrh.model.User;
import com.rh.gestionrh.service.AuthService;
import com.rh.gestionrh.service.CurrentUserService;
import com.rh.gestionrh.service.UserService;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/auth")
@RequiredArgsConstructor
public class AuthController {
    private final AuthService authService;
    private final UserService userService;
    private final CurrentUserService currentUserService; // Pour récupérer l'ID de l'utilisateur connecté

    @PostMapping("/login")
    public ResponseEntity<?> login(@RequestBody AuthRequestDTO request) {
        String token = authService.authentifier(request.getEmail(), request.getPassword());
        User user = userService.findByEmail(request.getEmail())
                .orElseThrow(() -> new RuntimeException("Utilisateur non trouvé"));
        return ResponseEntity.ok(new AuthResponseDTO(token, user.getId(), user.getRole().name()));
    }

    // NOUVEAU : Changer le mot de passe
    @PostMapping("/change-password")
    @PreAuthorize("isAuthenticated()")
    public ResponseEntity<?> changePassword(@RequestBody ChangePasswordRequestDTO request) {
        Long userId = currentUserService.getCurrentUserId();
        authService.changePassword(userId, request.getCurrentPassword(), request.getNewPassword());
        return ResponseEntity.ok().build();
    }
}