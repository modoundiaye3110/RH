package com.rh.gestionrh.repository;

import com.rh.gestionrh.model.AccidentTravail;
import com.rh.gestionrh.enums.GraviteAccident;
import org.springframework.data.jpa.repository.JpaRepository;
import java.util.List;

public interface AccidentTravailRepository extends JpaRepository<AccidentTravail, Long> {
    List<AccidentTravail> findByEmployeId(Long employeId);
    long countByGravite(GraviteAccident gravite);
}