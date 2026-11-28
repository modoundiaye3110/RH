package com.rh.gestionrh.service;

import com.rh.gestionrh.model.DepenseRH;
import com.rh.gestionrh.repository.DepenseRHRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import java.util.List;

@Service
@RequiredArgsConstructor
public class DepenseRHService {
    private final DepenseRHRepository depenseRepository;

    @Transactional
    public DepenseRH create(DepenseRH depense) {
        return depenseRepository.save(depense);
    }

    public List<DepenseRH> findAll() {
        return depenseRepository.findAll();
    }

   @Transactional
public void delete(Long id) {
    depenseRepository.deleteById(id);
}
}