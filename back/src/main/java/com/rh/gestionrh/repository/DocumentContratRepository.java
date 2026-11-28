package com.rh.gestionrh.repository;

import com.rh.gestionrh.model.DocumentContrat;
import org.springframework.data.jpa.repository.JpaRepository;
import java.util.List;

public interface DocumentContratRepository extends JpaRepository<DocumentContrat, Long> {
    List<DocumentContrat> findByContratId(Long contratId);
}