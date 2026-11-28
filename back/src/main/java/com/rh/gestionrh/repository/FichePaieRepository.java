package com.rh.gestionrh.repository;

import com.rh.gestionrh.model.FichePaie;
import org.springframework.data.jpa.repository.JpaRepository;
import java.util.List;
import java.util.Optional;

public interface FichePaieRepository extends JpaRepository<FichePaie, Long> {
    List<FichePaie> findByEmployeId(Long employeId);
    Optional<FichePaie> findByEmployeIdAndMoisAndAnnee(Long employeId, int mois, int annee);
    List<FichePaie> findByEmployeIdOrderByAnneeDescMoisDesc(Long employeId);
    void deleteByEmployeId(Long employeId);
}