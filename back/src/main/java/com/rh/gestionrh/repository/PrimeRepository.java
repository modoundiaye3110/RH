package com.rh.gestionrh.repository;

import com.rh.gestionrh.model.Prime;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import java.time.LocalDate;
import java.util.List;

public interface PrimeRepository extends JpaRepository<Prime, Long> {
    List<Prime> findByEmployeIdAndDateBetween(Long employeId, LocalDate start, LocalDate end);
    
    @Query("SELECT p FROM Prime p WHERE p.employe.id = :employeId AND YEAR(p.date) = :annee AND MONTH(p.date) = :mois")
    List<Prime> findByEmployeIdAndMoisAndAnnee(@Param("employeId") Long employeId, @Param("mois") int mois, @Param("annee") int annee);
}