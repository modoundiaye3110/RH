package com.rh.gestionrh.repository;

import com.rh.gestionrh.model.JourFerie;
import org.springframework.data.jpa.repository.JpaRepository;
import java.time.LocalDate;
import java.util.List;
import java.util.Optional;

public interface JourFerieRepository extends JpaRepository<JourFerie, Long> {
    Optional<JourFerie> findByDate(LocalDate date);
    List<JourFerie> findByDateBetween(LocalDate debut, LocalDate fin);
    Optional<JourFerie> findFirstByDateAfterOrderByDateAsc(LocalDate date);
}