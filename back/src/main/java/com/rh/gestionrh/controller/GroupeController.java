package com.rh.gestionrh.controller;

import com.rh.gestionrh.dto.GroupeDTO;
import com.rh.gestionrh.model.Groupe;
import com.rh.gestionrh.model.User;
import com.rh.gestionrh.repository.UserRepository;
import com.rh.gestionrh.service.GroupeService;
import lombok.RequiredArgsConstructor;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;
import java.util.List;
import java.util.stream.Collectors;

@RestController
@RequestMapping("/api/groupes")
@RequiredArgsConstructor
public class GroupeController {
    private final GroupeService groupeService;
    private final UserRepository userRepository;

    @GetMapping
    @PreAuthorize("hasAnyRole('ADMIN', 'RH')")
    public List<GroupeDTO> getAll() {
        return groupeService.findAll().stream().map(this::toDTO).collect(Collectors.toList());
    }

    @GetMapping("/organigramme")
    @PreAuthorize("isAuthenticated()")
    public List<GroupeDTO> getGroupesForOrganigramme() {
        return groupeService.findAll().stream().map(this::toDTO).collect(Collectors.toList());
    }

    @GetMapping("/manager/{managerId}")
    @PreAuthorize("isAuthenticated()")
    public List<GroupeDTO> getGroupesByManager(@PathVariable Long managerId) {
        return groupeService.findByManagerId(managerId).stream()
                .map(this::toDTO)
                .collect(Collectors.toList());
    }

    @GetMapping("/membre/{membreId}")
    @PreAuthorize("isAuthenticated()")
    public List<GroupeDTO> getGroupesByMembre(@PathVariable Long membreId) {
        return groupeService.findByMembreId(membreId).stream()
                .map(this::toDTO)
                .collect(Collectors.toList());
    }

    @GetMapping("/{id}")
    @PreAuthorize("hasAnyRole('ADMIN', 'RH')")
    public GroupeDTO getById(@PathVariable Long id) {
        return toDTO(groupeService.findById(id));
    }

    @PostMapping
    @PreAuthorize("hasRole('RH')")
    public GroupeDTO create(@RequestBody GroupeDTO dto) {
        Groupe groupe = new Groupe();
        groupe.setNom(dto.getNom());
        if (dto.getManagerId() != null) {
            User manager = userRepository.findById(dto.getManagerId())
                    .orElseThrow(() -> new RuntimeException("Manager non trouvé"));
            groupe.setManager(manager);
        }
        if (dto.getEmployeIds() != null && !dto.getEmployeIds().isEmpty()) {
            List<User> membres = userRepository.findAllById(dto.getEmployeIds());
            groupe.setMembres(membres);
        }
        Groupe saved = groupeService.create(groupe);
        return toDTO(saved);
    }

    @PutMapping("/{id}")
    @PreAuthorize("hasAnyRole('ADMIN', 'RH')")
    public GroupeDTO update(@PathVariable Long id, @RequestBody GroupeDTO dto) {
        Groupe groupe = groupeService.findById(id);
        groupe.setNom(dto.getNom());
        if (dto.getManagerId() != null) {
            User manager = userRepository.findById(dto.getManagerId())
                    .orElseThrow(() -> new RuntimeException("Manager non trouvé"));
            groupe.setManager(manager);
        }
        if (dto.getEmployeIds() != null) {
            List<User> membres = userRepository.findAllById(dto.getEmployeIds());
            groupe.setMembres(membres);
        }
        Groupe updated = groupeService.update(id, groupe);
        return toDTO(updated);
    }

    @DeleteMapping("/{id}")
    @PreAuthorize("hasAnyRole('ADMIN', 'RH')")
    public void delete(@PathVariable Long id) {
        groupeService.delete(id);
    }

    private GroupeDTO toDTO(Groupe groupe) {
        GroupeDTO dto = new GroupeDTO();
        dto.setId(groupe.getId());
        dto.setNom(groupe.getNom());
        if (groupe.getManager() != null) dto.setManagerId(groupe.getManager().getId());
        if (groupe.getMembres() != null) {
            dto.setEmployeIds(groupe.getMembres().stream().map(User::getId).collect(Collectors.toList()));
        }
        return dto;
    }
}