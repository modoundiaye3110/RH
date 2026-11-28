package com.rh.gestionrh.service;

import com.rh.gestionrh.model.TypeConge;
import com.rh.gestionrh.repository.TypeCongeRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import java.util.List;

@Service
@RequiredArgsConstructor
public class TypeCongeService {
    private final TypeCongeRepository typeCongeRepository;

    public List<TypeConge> findAll() {
        return typeCongeRepository.findAllByOrderByNomAsc();
    }

    @Transactional
    public TypeConge create(TypeConge typeConge) {
        return typeCongeRepository.save(typeConge);
    }
}