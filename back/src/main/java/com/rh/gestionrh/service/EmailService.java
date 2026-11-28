package com.rh.gestionrh.service;

import lombok.RequiredArgsConstructor;
import org.springframework.mail.SimpleMailMessage;
import org.springframework.mail.javamail.JavaMailSender;
import org.springframework.stereotype.Service;

@Service
@RequiredArgsConstructor
public class EmailService {
    private final JavaMailSender mailSender;

    public void envoyerMotDePasse(String to, String password) {
        SimpleMailMessage message = new SimpleMailMessage();
        message.setTo(to);
        message.setSubject("Bienvenue - Vos identifiants RH");
        message.setText("Bonjour,\n\nVotre compte a été créé.\nVotre mot de passe temporaire est : " + password + "\n\nConnectez-vous sur la plateforme.\n\nCordialement,\nL'équipe RH");
        mailSender.send(message);
    }
}