package com.rh.gestionrh.controller;

import com.rh.gestionrh.model.Commentaire;
import com.rh.gestionrh.service.CommentaireService;
import com.rh.gestionrh.service.CurrentUserService;
import lombok.RequiredArgsConstructor;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;
import java.util.List;

@RestController
@RequestMapping("/api/commentaires")
@RequiredArgsConstructor
public class CommentaireController {
    private final CommentaireService commentaireService;
    private final CurrentUserService currentUserService;

    @GetMapping("/{demandeType}/{demandeId}")
    @PreAuthorize("isAuthenticated()")
    public List<Commentaire> getCommentaires(@PathVariable String demandeType, @PathVariable Long demandeId) {
        return commentaireService.getCommentaires(demandeType, demandeId);
    }

    @PostMapping
    @PreAuthorize("hasAnyRole('MANAGER','RH','ADMIN')")
    public Commentaire ajouter(@RequestParam String demandeType, @RequestParam Long demandeId,
                               @RequestParam String contenu) {
        Long auteurId = currentUserService.getCurrentUserId();
        return commentaireService.ajouterCommentaire(demandeType, demandeId, auteurId, contenu);
    }
}