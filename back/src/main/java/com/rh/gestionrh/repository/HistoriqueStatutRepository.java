package com.rh.gestionrh.repository;

import com.rh.gestionrh.model.HistoriqueStatut;
import org.springframework.data.jpa.repository.JpaRepository;
import java.util.List;

public interface HistoriqueStatutRepository extends JpaRepository<HistoriqueStatut, Long> {
    List<HistoriqueStatut> findByEntityTypeAndEntityIdOrderByDateChangementDesc(String entityType, Long entityId);
}