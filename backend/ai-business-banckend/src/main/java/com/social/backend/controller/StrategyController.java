package com.social.backend.controller;

import com.social.backend.entity.StrategyConfig;
import com.social.backend.repository.StrategyConfigRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.Map;
import java.util.Optional;

@RestController
@RequestMapping("/api/strategy")
@CrossOrigin(origins = "http://localhost:3000")
public class StrategyController {

    @Autowired
    private StrategyConfigRepository repository;

    @PostMapping
    public ResponseEntity<?> saveStrategy(@RequestBody Map<String, Object> body) {
        try {
            String username = (String) body.getOrDefault("username", "default");
            
            Optional<StrategyConfig> existing = repository.findByUsername(username);
            StrategyConfig config = existing.orElse(new StrategyConfig());
            
            config.setUsername(username);
            
            Object pillars = body.get("pillars");
            if (pillars != null) {
                config.setPillarsJson(toJson(pillars));
            }
            
            Object schedule = body.get("schedule");
            if (schedule != null) {
                config.setScheduleJson(toJson(schedule));
            }
            
            Object learningLog = body.get("learningLog");
            if (learningLog != null) {
                config.setLearningLogJson(toJson(learningLog));
            }
            
            repository.save(config);
            return ResponseEntity.ok(Map.of("status", "saved"));
        } catch (Exception e) {
            return ResponseEntity.internalServerError().body(Map.of("error", e.getMessage()));
        }
    }

    @GetMapping
    public ResponseEntity<?> getStrategy(@RequestParam(defaultValue = "default") String username) {
        try {
            Optional<StrategyConfig> config = repository.findByUsername(username);
            if (config.isPresent()) {
                StrategyConfig c = config.get();
                Map<String, Object> response = new java.util.HashMap<>();
                if (c.getPillarsJson() != null) {
                    response.put("pillars", fromJson(c.getPillarsJson(), Map.class));
                }
                if (c.getScheduleJson() != null) {
                    response.put("schedule", fromJson(c.getScheduleJson(), java.util.List.class));
                }
                if (c.getLearningLogJson() != null) {
                    response.put("learningLog", fromJson(c.getLearningLogJson(), java.util.List.class));
                }
                return ResponseEntity.ok(response);
            }
            return ResponseEntity.ok(Map.of());
        } catch (Exception e) {
            return ResponseEntity.internalServerError().body(Map.of("error", e.getMessage()));
        }
    }

    private String toJson(Object obj) {
        try {
            return new com.fasterxml.jackson.databind.ObjectMapper().writeValueAsString(obj);
        } catch (Exception e) {
            return "{}";
        }
    }

    @SuppressWarnings("unchecked")
    private <T> T fromJson(String json, Class<T> clazz) {
        try {
            return new com.fasterxml.jackson.databind.ObjectMapper().readValue(json, clazz);
        } catch (Exception e) {
            return null;
        }
    }
}