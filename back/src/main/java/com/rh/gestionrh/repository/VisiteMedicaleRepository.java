package com.rh.gestionrh.repository;

import com.rh.gestionrh.model.VisiteMedicale;
import org.springframework.data.jpa.repository.JpaRepository;
import java.util.List;

public interface VisiteMedicaleRepository extends JpaRepository<VisiteMedicale, Long> {
    List<VisiteMedicale> findByEmployeId(Long employeId);
}