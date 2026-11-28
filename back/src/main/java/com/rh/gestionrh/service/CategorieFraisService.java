package com.rh.gestionrh.service;

import com.rh.gestionrh.model.CategorieFrais;
import com.rh.gestionrh.repository.CategorieFraisRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import java.util.List;
import java.util.Optional;

@Service
@RequiredArgsConstructor
public class CategorieFraisService {
    private final CategorieFraisRepository categorieFraisRepository;

    public List<CategorieFrais> findAll() {
        return categorieFraisRepository.findAll();
    }

    public Optional<CategorieFrais> findById(Long id) {
        return categorieFraisRepository.findById(id);
    }

    @Transactional
    public CategorieFrais create(CategorieFrais categorie) {
        return categorieFraisRepository.save(categorie);
    }

    @Transactional
    public CategorieFrais update(CategorieFrais categorie) {
        return categorieFraisRepository.save(categorie);
    }

    @Transactional
    public void delete(Long id) {
        categorieFraisRepository.deleteById(id);
    }
}