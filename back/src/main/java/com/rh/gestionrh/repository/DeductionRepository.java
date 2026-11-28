package com.rh.gestionrh.repository;

import com.rh.gestionrh.model.Deduction;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import java.time.LocalDate;
import java.util.List;

public interface DeductionRepository extends JpaRepository<Deduction, Long> {
    List<Deduction> findByEmployeIdAndDateBetween(Long employeId, LocalDate start, LocalDate end);
    
    @Query("SELECT d FROM Deduction d WHERE d.employe.id = :employeId AND YEAR(d.date) = :annee AND MONTH(d.date) = :mois")
    List<Deduction> findByEmployeIdAndMoisAndAnnee(@Param("employeId") Long employeId, @Param("mois") int mois, @Param("annee") int annee);
}