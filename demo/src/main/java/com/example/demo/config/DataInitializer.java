package com.example.demo.config;

import com.example.demo.entity.RecommendationEntity;
import com.example.demo.entity.SafetyDataEntity;
import com.example.demo.entity.UserEntity;
import com.example.demo.model.SafetyGuideline;
import com.example.demo.repository.RecommendationRepository;
import com.example.demo.repository.SafetyDataRepository;
import com.example.demo.repository.UserRepository;
import com.fasterxml.jackson.databind.ObjectMapper;
import org.springframework.boot.CommandLineRunner;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.security.crypto.password.PasswordEncoder;

import java.util.List;
import java.util.Map;
import java.util.UUID;

@Configuration
public class DataInitializer {

    @Bean
    CommandLineRunner initData(UserRepository userRepository,
                               RecommendationRepository recommendationRepository,
                               SafetyDataRepository safetyDataRepository,
                               PasswordEncoder passwordEncoder,
                               ObjectMapper objectMapper) {
        return args -> {
            if (userRepository.findByEmail("admin@gmail.com").isEmpty()) {
                UserEntity admin = new UserEntity();
                admin.setUid(UUID.randomUUID().toString());
                admin.setEmail("admin@gmail.com");
                admin.setPasswordHash(passwordEncoder.encode("admin123"));
                admin.setName("Admin");
                admin.setAge("30");
                admin.setRole("admin");
                admin.setQuizCompleted(true);
                admin.setCreatedAt(System.currentTimeMillis());
                userRepository.save(admin);
            }

            if (recommendationRepository.count() == 0) {
                seedRecommendations(recommendationRepository);
            } else {
                ensureRecommendationInterests(recommendationRepository);
            }

            if (safetyDataRepository.count() == 0) {
                try {
                    seedSafetyData(safetyDataRepository, objectMapper);
                } catch (Exception e) {
                    throw new RuntimeException("Failed to seed safety data", e);
                }
            }
        };
    }

    private void seedRecommendations(RecommendationRepository repo) {
        repo.saveAll(List.of(
            rec("Lahore", "Experience the cultural heart of Pakistan with historic monuments, vibrant food streets, and the magnificent Badshahi Mosque.",
                "Punjab", true, List.of("culture", "food", "history", "cities")),
            rec("Islamabad", "Visit Pakistan's beautiful capital city with its stunning Faisal Mosque, lush green Margalla Hills, and modern cityscape.",
                "Federal Territory", true, List.of("nature", "cities", "relaxation", "culture")),
            rec("Murree", "Explore this popular hill station with pine forests, cool climate, and fun activities like chairlift rides and hiking trails.",
                "Punjab", false, List.of("mountains", "nature", "adventure", "relaxation")),
            rec("Hunza Valley", "Discover breathtaking mountain landscapes, serene lakes, ancient forts, and the famous Attabad Lake in this northern paradise.",
                "Gilgit-Baltistan", true, List.of("mountains", "nature", "adventure", "photography")),
            rec("Swat Valley", "Experience the 'Switzerland of Pakistan' with lush green meadows, crystal clear rivers, and beautiful mountainous terrain.",
                "Khyber Pakhtunkhwa", true, List.of("mountains", "nature", "adventure", "photography")),
            rec("Naran Kaghan", "Visit stunning valleys with alpine lakes, waterfalls, and the famous Saiful Muluk Lake surrounded by snow-capped peaks.",
                "Khyber Pakhtunkhwa", false, List.of("mountains", "nature", "adventure", "photography")),
            rec("Karachi", "Explore Pakistan's largest city with beautiful beaches, bustling markets, historic architecture, and delicious seafood cuisine.",
                "Sindh", true, List.of("beaches", "food", "cities", "culture")),
            rec("Mohenjo-daro", "Visit one of the world's oldest civilizations and explore the archaeological ruins of this ancient Indus Valley city.",
                "Sindh", true, List.of("history", "culture", "photography")),
            rec("Taxila", "Discover the ancient Buddhist archaeological site with ruins dating back to the Gandhara civilization and fascinating museums.",
                "Punjab", false, List.of("history", "culture", "photography")),
            rec("Skardu", "Experience the tranquil beauty of this high-altitude desert valley with majestic mountains, serene lakes, and historic forts.",
                "Gilgit-Baltistan", true, List.of("mountains", "nature", "adventure", "photography", "relaxation")),
            rec("Quetta", "Visit the 'Fruit Garden of Pakistan' known for its mild climate, fruit orchards, and natural beauty surrounded by mountains.",
                "Balochistan", true, List.of("nature", "food", "culture", "mountains")),
            rec("Kalash Valley", "Discover the unique culture, colorful festivals, and beautiful landscapes of the ancient Kalash people in these remote valleys.",
                "Khyber Pakhtunkhwa", false, List.of("culture", "adventure", "nature", "photography"))
        ));
    }

    private void ensureRecommendationInterests(RecommendationRepository repo) {
        Map<String, List<String>> interestMap = Map.ofEntries(
            Map.entry("Lahore", List.of("culture", "food", "history", "cities")),
            Map.entry("Islamabad", List.of("nature", "cities", "relaxation", "culture")),
            Map.entry("Murree", List.of("mountains", "nature", "adventure", "relaxation")),
            Map.entry("Hunza Valley", List.of("mountains", "nature", "adventure", "photography")),
            Map.entry("Swat Valley", List.of("mountains", "nature", "adventure", "photography")),
            Map.entry("Naran Kaghan", List.of("mountains", "nature", "adventure", "photography")),
            Map.entry("Karachi", List.of("beaches", "food", "cities", "culture")),
            Map.entry("Mohenjo-daro", List.of("history", "culture", "photography")),
            Map.entry("Taxila", List.of("history", "culture", "photography")),
            Map.entry("Skardu", List.of("mountains", "nature", "adventure", "photography", "relaxation")),
            Map.entry("Quetta", List.of("nature", "food", "culture", "mountains")),
            Map.entry("Kalash Valley", List.of("culture", "adventure", "nature", "photography"))
        );

        for (RecommendationEntity entity : repo.findAll()) {
            if (entity.getInterests() == null || entity.getInterests().isEmpty()) {
                List<String> interests = interestMap.get(entity.getName());
                if (interests != null) {
                    entity.setInterests(interests);
                    repo.save(entity);
                }
            }
        }
    }

    private RecommendationEntity rec(String name, String desc, String region, boolean featured, List<String> interests) {
        RecommendationEntity r = new RecommendationEntity();
        r.setName(name);
        r.setDescription(desc);
        r.setImageUrl("/api/placeholder/400/320");
        r.setRegion(region);
        r.setFeatured(featured);
        r.setInterests(interests);
        return r;
    }

    private void seedSafetyData(SafetyDataRepository repo, ObjectMapper objectMapper) throws Exception {
        SafetyGuideline sg = new SafetyGuideline();
        sg.setGuidelines(Map.of(
            "General Safety", List.of(
                "Always inform someone about your travel plans",
                "Keep copies of important documents",
                "Stay aware of your surroundings"
            ),
            "Health", List.of(
                "Drink bottled or boiled water",
                "Use mosquito repellent in rural areas",
                "Carry a basic first aid kit"
            ),
            "Transportation", List.of(
                "Use registered taxi services",
                "Avoid traveling alone at night",
                "Keep emergency contacts handy"
            )
        ));
        SafetyGuideline.EmergencyContact c1 = new SafetyGuideline.EmergencyContact();
        c1.setId("1"); c1.setTitle("Rescue 1122"); c1.setNumber("1122");
        SafetyGuideline.EmergencyContact c2 = new SafetyGuideline.EmergencyContact();
        c2.setId("2"); c2.setTitle("Police Emergency"); c2.setNumber("15");
        sg.setEmergencyContacts(List.of(c1, c2));

        repo.save(new SafetyDataEntity(objectMapper.writeValueAsString(sg)));
    }
}
