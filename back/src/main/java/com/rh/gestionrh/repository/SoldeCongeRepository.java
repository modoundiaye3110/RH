package com.rh.gestionrh.repository;

import com.rh.gestionrh.model.SoldeConge;
import org.springframework.data.jpa.repository.JpaRepository;
import java.util.List;
import java.util.Optional;

public interface SoldeCongeRepository extends JpaRepository<SoldeConge, Long> {
    Optional<SoldeConge> findByEmployeIdAndTypeCongeIdAndAnnee(Long employeId, Long typeCongeId, int annee);
    List<SoldeConge> findByEmployeId(Long employeId);
    List<SoldeConge> findByEmployeIdAndAnnee(Long employeId, int annee);
    void deleteByEmployeId(Long employeId);
    List<SoldeConge> findByEmployeIdIn(List<Long> employeIds);

    // 🔥 Nouvelle méthode pour vérifier l'existence d'un solde
    boolean existsByEmployeIdAndTypeCongeIdAndAnnee(Long employeId, Long typeCongeId, int annee);
}