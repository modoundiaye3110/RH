package com.rh.gestionrh.repository;

import com.rh.gestionrh.model.DemandeMutation;
import com.rh.gestionrh.enums.StatutDemande;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import java.util.List;

public interface DemandeMutationRepository extends JpaRepository<DemandeMutation, Long> {
    List<DemandeMutation> findByEmployeId(Long employeId);
    List<DemandeMutation> findByStatut(StatutDemande statut);
    List<DemandeMutation> findByInitiateurId(Long initiateurId);
    
    @Query("SELECT d FROM DemandeMutation d WHERE d.employe.manager.id = :managerId")
    List<DemandeMutation> findDemandesForManager(@Param("managerId") Long managerId);
    
    void deleteByEmployeId(Long employeId);
}