package com.social.backend.controller;

import com.social.backend.entity.BusinessProfile;
import com.social.backend.service.BusinessProfileService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Optional;

@RestController
@RequestMapping("/api/business-profile")
public class BusinessProfileController {

    @Autowired
    private BusinessProfileService businessProfileService;

    @PostMapping
    public BusinessProfile saveBusinessProfile(@RequestBody BusinessProfile businessProfile) {
        return businessProfileService.saveBusinessProfile(businessProfile);
    }

    @GetMapping
    public List<BusinessProfile> getAllBusinessProfiles() {
        return businessProfileService.getAllBusinessProfiles();
    }

    @GetMapping("/{id}")
    public Optional<BusinessProfile> getBusinessProfileById(@PathVariable Long id) {
        return businessProfileService.getBusinessProfileById(id);
    }

    @DeleteMapping("/{id}")
    public String deleteBusinessProfile(@PathVariable Long id) {
        businessProfileService.deleteBusinessProfile(id);
        return "Business Profile deleted successfully!";
    }
}