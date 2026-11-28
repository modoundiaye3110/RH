package com.rh.gestionrh.repository;

import com.rh.gestionrh.model.CategorieFrais;
import org.springframework.data.jpa.repository.JpaRepository;
import java.util.Optional;

public interface CategorieFraisRepository extends JpaRepository<CategorieFrais, Long> {
    Optional<CategorieFrais> findByNom(String nom);
}