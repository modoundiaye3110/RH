package com.rh.gestionrh.service;

import com.rh.gestionrh.model.Commentaire;
import com.rh.gestionrh.model.User;
import com.rh.gestionrh.repository.CommentaireRepository;
import com.rh.gestionrh.repository.UserRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import java.time.LocalDateTime;
import java.util.List;

@Service
@RequiredArgsConstructor
public class CommentaireService {
    private final CommentaireRepository commentaireRepository;
    private final UserRepository userRepository;

    @Transactional
    public Commentaire ajouterCommentaire(String demandeType, Long demandeId, Long auteurId, String contenu) {
        User auteur = userRepository.findById(auteurId)
                .orElseThrow(() -> new RuntimeException("Utilisateur non trouvé"));
        Commentaire commentaire = new Commentaire();
        commentaire.setDemandeType(demandeType);
        commentaire.setDemandeId(demandeId);
        commentaire.setAuteur(auteur);
        commentaire.setContenu(contenu);
        commentaire.setDateCreation(LocalDateTime.now());
        return commentaireRepository.save(commentaire);
    }

    public List<Commentaire> getCommentaires(String demandeType, Long demandeId) {
        return commentaireRepository.findByDemandeTypeAndDemandeIdOrderByDateCreationDesc(demandeType, demandeId);
    }
}