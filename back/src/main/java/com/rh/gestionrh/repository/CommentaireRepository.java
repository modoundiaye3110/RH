package com.rh.gestionrh.repository;

import com.rh.gestionrh.model.Commentaire;
import org.springframework.data.jpa.repository.JpaRepository;
import java.util.List;

public interface CommentaireRepository extends JpaRepository<Commentaire, Long> {
    List<Commentaire> findByDemandeTypeAndDemandeIdOrderByDateCreationDesc(String demandeType, Long demandeId);
}