package com.social.backend.service;

import com.social.backend.entity.BusinessProfile;
import com.social.backend.repository.BusinessProfileRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;

import java.util.List;
import java.util.Optional;

@Service
public class BusinessProfileService {

    @Autowired
    private BusinessProfileRepository repository;

    public BusinessProfile saveBusinessProfile(BusinessProfile businessProfile) {
        return repository.save(businessProfile);
    }

    public List<BusinessProfile> getAllBusinessProfiles() {
        return repository.findAll();
    }

    public Optional<BusinessProfile> getBusinessProfileById(Long id) {
        return repository.findById(id);
    }

    public void deleteBusinessProfile(Long id) {
        repository.deleteById(id);
    }
}