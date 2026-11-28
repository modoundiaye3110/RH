package com.rh.gestionrh.repository;

import com.rh.gestionrh.model.OffreEmploi;
import com.rh.gestionrh.enums.StatutOffreEmploi;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;
import java.util.List;

@Repository
public interface OffreEmploiRepository extends JpaRepository<OffreEmploi, Long> {
    List<OffreEmploi> findByStatut(StatutOffreEmploi statut);
    List<OffreEmploi> findByStatut(String statut);
}