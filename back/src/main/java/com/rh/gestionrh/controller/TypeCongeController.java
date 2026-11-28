package com.rh.gestionrh.controller;

import com.rh.gestionrh.dto.TypeCongeDTO;
import com.rh.gestionrh.model.TypeConge;
import com.rh.gestionrh.service.TypeCongeService;
import lombok.RequiredArgsConstructor;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;
import java.util.List;
import java.util.stream.Collectors;

@RestController
@RequestMapping("/api/types-conge")
@RequiredArgsConstructor
public class TypeCongeController {
    private final TypeCongeService typeCongeService;

    @GetMapping
    public List<TypeCongeDTO> getAll() {
        List<TypeConge> types = typeCongeService.findAll();
        return types.stream().map(this::toDTO).collect(Collectors.toList());
    }

    @PostMapping
    @PreAuthorize("hasRole('ADMIN')")
    public TypeCongeDTO create(@RequestBody TypeConge typeConge) {
        TypeConge saved = typeCongeService.create(typeConge);
        return toDTO(saved);
    }

    private TypeCongeDTO toDTO(TypeConge type) {
        TypeCongeDTO dto = new TypeCongeDTO();
        dto.setId(type.getId());
        dto.setNom(type.getNom());
        dto.setDeductible(type.isDeductible());
        dto.setCouleur(type.getCouleur());
        return dto;
    }
}