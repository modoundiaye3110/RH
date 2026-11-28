package com.rh.gestionrh.repository;

import com.rh.gestionrh.model.Contrat;
import com.rh.gestionrh.enums.StatutContrat;
import org.springframework.data.jpa.repository.JpaRepository;
import java.time.LocalDate;
import java.util.List;

public interface ContratRepository extends JpaRepository<Contrat, Long> {
    List<Contrat> findByEmployeId(Long employeId);
    List<Contrat> findByStatut(StatutContrat statut);
    List<Contrat> findByDateFinBefore(LocalDate date);
    void deleteByEmployeId(Long employeId);
}