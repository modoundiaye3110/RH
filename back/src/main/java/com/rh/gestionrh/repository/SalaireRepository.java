package com.rh.gestionrh.repository;

import com.rh.gestionrh.model.Salaire;
import org.springframework.data.jpa.repository.JpaRepository;
import java.time.LocalDate;
import java.util.List;
import java.util.Optional;

public interface SalaireRepository extends JpaRepository<Salaire, Long> {
    List<Salaire> findByEmployeIdOrderByDateDebutDesc(Long employeId);
    Optional<Salaire> findFirstByEmployeIdOrderByDateDebutDesc(Long employeId);
    List<Salaire> findByEmployeIdAndDateDebutLessThanEqual(Long employeId, LocalDate date);
}