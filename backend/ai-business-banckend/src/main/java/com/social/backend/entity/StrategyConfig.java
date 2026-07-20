package com.social.backend.entity;

import jakarta.persistence.*;

@Entity
@Table(name = "strategy_config")
public class StrategyConfig {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(columnDefinition = "TEXT")
    private String pillarsJson;

    @Column(columnDefinition = "TEXT")
    private String scheduleJson;

    @Column(columnDefinition = "TEXT")
    private String learningLogJson;

    private String username;

    public StrategyConfig() {}

    public Long getId() { return id; }
    public void setId(Long id) { this.id = id; }

    public String getPillarsJson() { return pillarsJson; }
    public void setPillarsJson(String pillarsJson) { this.pillarsJson = pillarsJson; }

    public String getScheduleJson() { return scheduleJson; }
    public void setScheduleJson(String scheduleJson) { this.scheduleJson = scheduleJson; }

    public String getLearningLogJson() { return learningLogJson; }
    public void setLearningLogJson(String learningLogJson) { this.learningLogJson = learningLogJson; }

    public String getUsername() { return username; }
    public void setUsername(String username) { this.username = username; }
}