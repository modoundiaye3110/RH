package com.rh.gestionrh.repository;

import com.rh.gestionrh.model.DemandeConge;
import com.rh.gestionrh.enums.StatutDemande;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import java.util.List;

public interface DemandeCongeRepository extends JpaRepository<DemandeConge, Long> {
    List<DemandeConge> findByEmployeId(Long employeId);
    List<DemandeConge> findByStatut(StatutDemande statut);
    
    @Query("SELECT d FROM DemandeConge d WHERE d.employe.manager.id = :managerId")
    List<DemandeConge> findDemandesForManager(@Param("managerId") Long managerId);
    
    List<DemandeConge> findByStatutAndEmployeManagerId(StatutDemande statut, Long managerId);
    void deleteByEmployeId(Long employeId);
    
    // 🔥 NOUVEAU
    List<DemandeConge> findByEmployeIdIn(List<Long> employeIds);
}