package com.rh.gestionrh.repository;

import com.rh.gestionrh.model.Retard;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import java.time.LocalDate;
import java.util.List;

public interface RetardRepository extends JpaRepository<Retard, Long> {
    List<Retard> findByEmployeId(Long employeId);
    List<Retard> findByEmployeIdAndDateBetween(Long employeId, LocalDate debut, LocalDate fin);

    @Query("SELECT COALESCE(SUM(r.minutesRetard), 0) FROM Retard r WHERE r.employe.id = :employeId AND r.date BETWEEN :debut AND :fin")
    int sumMinutesRetardByEmployeIdAndDateBetween(@Param("employeId") Long employeId, @Param("debut") LocalDate debut, @Param("fin") LocalDate fin);
    
    // RetardRepository.java
    void deleteByEmployeId(Long employeId);
}