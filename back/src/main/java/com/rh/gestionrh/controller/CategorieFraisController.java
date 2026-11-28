package com.rh.gestionrh.controller;

import com.rh.gestionrh.model.CategorieFrais;
import com.rh.gestionrh.service.CategorieFraisService;
import lombok.RequiredArgsConstructor;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;
import java.util.List;

@RestController
@RequestMapping("/api/categories-frais")
@RequiredArgsConstructor
public class CategorieFraisController {
    private final CategorieFraisService categorieService;

    @GetMapping
    public List<CategorieFrais> getAll() {
        return categorieService.findAll();
    }

    @PostMapping
    @PreAuthorize("hasRole('ADMIN')")
    public CategorieFrais create(@RequestBody CategorieFrais categorie) {
        return categorieService.create(categorie);
    }
}