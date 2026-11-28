package com.rh.gestionrh.repository;

import com.rh.gestionrh.model.User;
import com.rh.gestionrh.enums.RoleName;
import org.springframework.data.jpa.repository.JpaRepository;
import java.util.List;
import java.util.Optional;

public interface UserRepository extends JpaRepository<User, Long> {
    Optional<User> findByEmail(String email);
    List<User> findByRole(RoleName role);
    List<User> findByManager(User manager);
    List<User> findByGroupeId(Long groupeId);
    boolean existsByEmail(String email);
}