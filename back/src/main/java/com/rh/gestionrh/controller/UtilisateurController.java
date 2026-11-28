package com.rh.gestionrh.controller;

import com.rh.gestionrh.dto.UserCreateDTO;
import com.rh.gestionrh.dto.UtilisateurDTO;
import com.rh.gestionrh.model.User;
import com.rh.gestionrh.service.UploadService;
import com.rh.gestionrh.service.UserService;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.multipart.MultipartFile;

import java.io.IOException;
import java.util.List;
import java.util.Map;
import java.util.stream.Collectors;

@RestController
@RequestMapping("/api/utilisateurs")
@RequiredArgsConstructor
@Slf4j
public class UtilisateurController {
    private final UserService userService;
    private final UploadService uploadService;

    @GetMapping
    @PreAuthorize("hasAnyRole('ADMIN', 'RH')")
    public List<UtilisateurDTO> getAll() {
        return userService.findAll().stream().map(this::toDTO).collect(Collectors.toList());
    }

    @GetMapping("/organigramme")
    @PreAuthorize("isAuthenticated()")
    public List<UtilisateurDTO> getUsersForOrganigramme() {
        return userService.findAll().stream().map(this::toDTO).collect(Collectors.toList());
    }

    @GetMapping("/me")
    @PreAuthorize("isAuthenticated()")
    public ResponseEntity<UtilisateurDTO> getCurrentUser(Authentication authentication) {
        String email = authentication.getName();
        User user = userService.findByEmail(email).orElseThrow();
        return ResponseEntity.ok(toDTO(user));
    }

    @GetMapping("/me/equipe")
    @PreAuthorize("hasRole('MANAGER')")
    public ResponseEntity<List<UtilisateurDTO>> getMyTeam(Authentication authentication) {
        String email = authentication.getName();
        User manager = userService.findByEmail(email)
                .orElseThrow(() -> new RuntimeException("Manager non trouvé"));
        List<User> equipe = userService.findByManager(manager);
        return ResponseEntity.ok(equipe.stream().map(this::toDTO).collect(Collectors.toList()));
    }

    @GetMapping("/me/equipe-groupes")
    @PreAuthorize("hasRole('MANAGER')")
    public ResponseEntity<List<UtilisateurDTO>> getMyTeamFromGroups(Authentication authentication) {
        String email = authentication.getName();
        User manager = userService.findByEmail(email)
                .orElseThrow(() -> new RuntimeException("Manager non trouvé"));
        List<User> equipe = userService.getEmployesByManagerGroups(manager.getId());
        return ResponseEntity.ok(equipe.stream().map(this::toDTO).collect(Collectors.toList()));
    }

    @GetMapping("/{id}")
    @PreAuthorize("hasAnyRole('ADMIN', 'RH', 'MANAGER') or #id == authentication.principal.id")
    public ResponseEntity<UtilisateurDTO> getById(@PathVariable Long id) {
        User user = userService.findById(id).orElseThrow();
        return ResponseEntity.ok(toDTO(user));
    }

    @PostMapping
    @PreAuthorize("hasAnyRole('ADMIN', 'RH')")
    public UtilisateurDTO create(@RequestBody UserCreateDTO dto) {
        User user = userService.createUser(dto);
        return toDTO(user);
    }

    @PutMapping("/{id}")
    @PreAuthorize("hasAnyRole('ADMIN', 'RH') or #id == authentication.principal.id")
    public UtilisateurDTO update(@PathVariable Long id, @RequestBody User user) {
        log.info("📥 Reçu PUT /utilisateurs/{} - nom: {}, prenom: {}, email: {}, photoUrl: {}",
                id, user.getNom(), user.getPrenom(), user.getEmail(), user.getPhotoUrl());
        user.setId(id);
        return toDTO(userService.updateUser(user));
    }

    @DeleteMapping("/{id}")
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<Void> delete(@PathVariable Long id) {
        userService.deleteUser(id);
        return ResponseEntity.noContent().build();
    }

    // 🔥 Upload de la photo de profil
    @PostMapping("/photo")
    @PreAuthorize("isAuthenticated()")
    public ResponseEntity<?> uploadPhoto(@RequestParam("photo") MultipartFile file, Authentication auth) throws IOException {
        User user = userService.findByEmail(auth.getName())
                .orElseThrow(() -> new RuntimeException("Utilisateur non trouvé"));
        String fileUrl = uploadService.saveFile(file);
        user.setPhotoUrl(fileUrl);
        userService.updateUser(user);
        return ResponseEntity.ok(Map.of("url", fileUrl));
    }

    // 🔥 Conversion en DTO
    private UtilisateurDTO toDTO(User u) {
        UtilisateurDTO dto = new UtilisateurDTO();
        dto.setId(u.getId());
        dto.setNom(u.getNom());
        dto.setPrenom(u.getPrenom());
        dto.setEmail(u.getEmail());
        dto.setTelephone(u.getTelephone());
        dto.setAdresse(u.getAdresse());
        dto.setCni(u.getCni());
        dto.setPoste(u.getPoste());
        dto.setService(u.getService());
        dto.setDateEmbauche(u.getDateEmbauche());
        dto.setRoleLibelle(u.getRole().name());
        dto.setManagerId(u.getManager() != null ? u.getManager().getId() : null);
        dto.setSoldeCongeActuel(u.getSoldeCongeActuel());
        dto.setPhotoUrl(u.getPhotoUrl());
        return dto;
    }
}