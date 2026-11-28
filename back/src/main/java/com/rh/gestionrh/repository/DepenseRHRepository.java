package com.rh.gestionrh.repository;

import com.rh.gestionrh.model.DepenseRH;
import org.springframework.data.jpa.repository.JpaRepository;
import java.time.LocalDate;
import java.util.List;

public interface DepenseRHRepository extends JpaRepository<DepenseRH, Long> {
    List<DepenseRH> findByService(String service);
    List<DepenseRH> findByDateBetween(LocalDate start, LocalDate end);
}