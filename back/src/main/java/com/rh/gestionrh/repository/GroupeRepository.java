package com.rh.gestionrh.repository;

import com.rh.gestionrh.model.Groupe;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import java.util.List;

public interface GroupeRepository extends JpaRepository<Groupe, Long> {
    // Récupérer tous les groupes dont le manager est donné
    List<Groupe> findByManagerId(Long managerId);
    
    // Récupérer les groupes auxquels un employé appartient (par son ID)
    @Query("SELECT g FROM Groupe g JOIN g.membres m WHERE m.id = :membreId")
    List<Groupe> findByMembresId(@Param("membreId") Long membreId);
}