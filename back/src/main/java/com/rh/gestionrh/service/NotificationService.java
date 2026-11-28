package com.rh.gestionrh.service;

import com.rh.gestionrh.model.Notification;
import com.rh.gestionrh.model.User;
import com.rh.gestionrh.repository.NotificationRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import java.time.LocalDateTime;
import java.util.List;

@Service
@RequiredArgsConstructor
public class NotificationService {
    private final NotificationRepository notificationRepository;
    private final UserService userService;

    @Transactional
    public void creerNotification(Long userId, String titre, String contenu, String type) {
        User user = userService.findById(userId)
                .orElseThrow(() -> new RuntimeException("Utilisateur non trouvé"));
        Notification notif = new Notification();
        notif.setUser(user);
        notif.setTitre(titre);
        notif.setContenu(contenu);
        notif.setType(type);
        notif.setLu(false);
        notif.setDate(LocalDateTime.now());
        notificationRepository.save(notif);
    }

    public List<Notification> getNonLues(Long userId) {
        return notificationRepository.findByUserIdAndLuFalse(userId);
    }

    public List<Notification> getAllByUser(Long userId) {
        return notificationRepository.findByUserIdOrderByDateDesc(userId);
    }

    @Transactional
    public void marquerCommeLue(Long notificationId) {
        Notification notif = notificationRepository.findById(notificationId)
                .orElseThrow(() -> new RuntimeException("Notification non trouvée"));
        notif.setLu(true);
        notificationRepository.save(notif);
    }
}