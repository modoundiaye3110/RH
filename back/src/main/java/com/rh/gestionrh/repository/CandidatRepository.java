package com.rh.gestionrh.repository;

import com.rh.gestionrh.model.Candidat;
import com.rh.gestionrh.enums.EtapeCandidature;
import org.springframework.data.jpa.repository.JpaRepository;
import java.util.List;

public interface CandidatRepository extends JpaRepository<Candidat, Long> {
    List<Candidat> findByOffreId(Long offreId);
    List<Candidat> findByEtape(EtapeCandidature etape);
}