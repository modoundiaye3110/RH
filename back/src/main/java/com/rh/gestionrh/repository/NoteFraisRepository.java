package com.rh.gestionrh.repository;

import com.rh.gestionrh.model.NoteFrais;
import com.rh.gestionrh.enums.StatutNoteFrais;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import java.util.List;

public interface NoteFraisRepository extends JpaRepository<NoteFrais, Long> {
    List<NoteFrais> findByEmployeId(Long employeId);
    List<NoteFrais> findByStatut(StatutNoteFrais statut);
    
    @Query("SELECT n FROM NoteFrais n WHERE n.employe.manager.id = :managerId")
    List<NoteFrais> findNotesForManager(@Param("managerId") Long managerId);

    // 🔥 NOUVEAU
    List<NoteFrais> findByEmployeIdIn(List<Long> employeIds);

    void deleteByEmployeId(Long employeId);
}