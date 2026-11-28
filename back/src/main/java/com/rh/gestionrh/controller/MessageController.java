package com.rh.gestionrh.controller;

import com.rh.gestionrh.dto.MessageDTO;
import com.rh.gestionrh.dto.MessageRequestDTO;
import com.rh.gestionrh.model.Message;
import com.rh.gestionrh.service.CurrentUserService;
import com.rh.gestionrh.service.MessageService;
import lombok.RequiredArgsConstructor;
import org.springframework.core.io.Resource;
import org.springframework.core.io.UrlResource;
import org.springframework.http.HttpHeaders;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

import java.net.MalformedURLException;
import java.nio.file.Path;
import java.nio.file.Paths;
import java.util.List;
import java.util.Map;
import java.util.stream.Collectors;

@RestController
@RequestMapping("/api/messages")
@RequiredArgsConstructor
public class MessageController {
    private final MessageService messageService;
    private final CurrentUserService currentUserService;

    // Mapping entité → DTO
    private MessageDTO toDTO(Message m) {
        MessageDTO dto = new MessageDTO();
        dto.setId(m.getId());
        dto.setExpediteurId(m.getExpediteur().getId());
        dto.setDestinataireId(m.getDestinataire().getId());
        dto.setContenu(m.getContenu());
        dto.setType(m.getType());
        dto.setFichierNom(m.getFichierNom());
        dto.setFichierUrl(m.getFichierUrl());
        dto.setLu(m.isLu());
        dto.setCreatedAt(m.getCreatedAt());
        return dto;
    }

    @PostMapping
    @PreAuthorize("isAuthenticated()")
    public ResponseEntity<MessageDTO> envoyer(@RequestBody MessageRequestDTO dto) {
        Long expediteurId = currentUserService.getCurrentUserId();
        Message saved = messageService.envoyerMessage(
                expediteurId,
                dto.getDestinataireId(),
                dto.getContenu(),
                dto.getType(),
                dto.getFichierNom(),
                dto.getFichierUrl()
        );
        return ResponseEntity.ok(toDTO(saved));
    }

    @GetMapping("/conversation/{autreId}")
    @PreAuthorize("isAuthenticated()")
    public ResponseEntity<List<MessageDTO>> conversation(@PathVariable Long autreId) {
        Long currentId = currentUserService.getCurrentUserId();
        List<MessageDTO> dtos = messageService.getConversation(currentId, autreId)
                .stream()
                .map(this::toDTO)
                .collect(Collectors.toList());
        return ResponseEntity.ok(dtos);
    }

    @GetMapping("/nonlus")
    @PreAuthorize("isAuthenticated()")
    public ResponseEntity<Long> getNombreNonLus() {
        Long currentUserId = currentUserService.getCurrentUserId();
        return ResponseEntity.ok(messageService.getNombreNonLus(currentUserId));
    }

    @GetMapping("/non-lus-par-contact")
    @PreAuthorize("isAuthenticated()")
    public ResponseEntity<Map<Long, Long>> getNonLusParContact() {
        Long currentUserId = currentUserService.getCurrentUserId();
        return ResponseEntity.ok(messageService.getNonLusParContact(currentUserId));
    }

    @PutMapping("/lus/{expediteurId}")
    @PreAuthorize("isAuthenticated()")
    public ResponseEntity<Void> marquerTousCommeLus(@PathVariable Long expediteurId) {
        Long currentUserId = currentUserService.getCurrentUserId();
        messageService.marquerTousCommeLus(currentUserId, expediteurId);
        return ResponseEntity.ok().build();
    }

    // 🔥 Endpoint pour servir les fichiers téléchargés
    @GetMapping("/uploads/{filename}")
    @PreAuthorize("permitAll()")
    public ResponseEntity<Resource> getFile(@PathVariable String filename) {
        try {
            Path file = Paths.get("uploads").resolve(filename);
            Resource resource = new UrlResource(file.toUri());
            if (resource.exists() && resource.isReadable()) {
                return ResponseEntity.ok()
                        .header(HttpHeaders.CONTENT_DISPOSITION, "inline; filename=\"" + resource.getFilename() + "\"")
                        .body(resource);
            } else {
                return ResponseEntity.notFound().build();
            }
        } catch (MalformedURLException e) {
            return ResponseEntity.badRequest().build();
        }
    }
}