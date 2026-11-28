package com.rh.gestionrh.repository;

import com.rh.gestionrh.model.Maladie;
import org.springframework.data.jpa.repository.JpaRepository;
import java.util.List;

public interface MaladieRepository extends JpaRepository<Maladie, Long> {
    List<Maladie> findByEmployeId(Long employeId);
}