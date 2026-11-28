package com.rh.gestionrh.repository;

import com.rh.gestionrh.model.Notification;
import org.springframework.data.jpa.repository.JpaRepository;
import java.util.List;

public interface NotificationRepository extends JpaRepository<Notification, Long> {
    List<Notification> findByUserIdAndLuFalse(Long userId);
    List<Notification> findByUserIdOrderByDateDesc(Long userId);
     void deleteByUserId(Long userId);  // Ajoutez cette ligne
}