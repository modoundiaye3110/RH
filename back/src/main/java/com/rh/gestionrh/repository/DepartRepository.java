package com.rh.gestionrh.repository;

import com.rh.gestionrh.model.Depart;
import com.rh.gestionrh.enums.StatutDemande;
import org.springframework.data.jpa.repository.JpaRepository;
import java.util.List;

public interface DepartRepository extends JpaRepository<Depart, Long> {
    List<Depart> findByEmployeId(Long employeId);
    List<Depart> findByStatut(StatutDemande statut);
    List<Depart> findByStatutIn(List<StatutDemande> statuts);
    void deleteByEmployeId(Long employeId);
}