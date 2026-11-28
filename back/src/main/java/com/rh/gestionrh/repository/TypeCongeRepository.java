package com.rh.gestionrh.repository;

import com.rh.gestionrh.model.TypeConge;
import org.springframework.data.jpa.repository.JpaRepository;
import java.util.List;
import java.util.Optional;

public interface TypeCongeRepository extends JpaRepository<TypeConge, Long> {
    Optional<TypeConge> findByNom(String nom);
    List<TypeConge> findAllByOrderByNomAsc();
}