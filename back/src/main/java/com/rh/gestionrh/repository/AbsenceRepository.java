package com.rh.gestionrh.repository;

import com.rh.gestionrh.model.Absence;
import org.springframework.data.jpa.repository.JpaRepository;
import java.time.LocalDate;
import java.util.List;

public interface AbsenceRepository extends JpaRepository<Absence, Long> {
    List<Absence> findByEmployeId(Long employeId);
    List<Absence> findByEmployeIdAndDateBetween(Long employeId, LocalDate debut, LocalDate fin);
    long countByEmployeIdAndJustifieeFalseAndDateBetween(Long employeId, LocalDate debut, LocalDate fin);
    
    // NoteFraisRepository.java
void deleteByEmployeId(Long employeId);
}