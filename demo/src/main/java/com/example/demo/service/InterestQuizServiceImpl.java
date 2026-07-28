package com.example.demo.service;

import com.example.demo.entity.RecommendationEntity;
import com.example.demo.entity.UserEntity;
import com.example.demo.entity.UserInterestProfileEntity;
import com.example.demo.entity.UserRecommendationHistoryEntity;
import com.example.demo.model.*;
import com.example.demo.repository.RecommendationRepository;
import com.example.demo.repository.UserInterestProfileRepository;
import com.example.demo.repository.UserRecommendationHistoryRepository;
import com.example.demo.repository.UserRepository;
import com.example.demo.util.EntityMapper;
import com.fasterxml.jackson.databind.ObjectMapper;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.*;
import java.util.stream.Collectors;

@Service
public class InterestQuizServiceImpl implements InterestQuizService {

    private final UserRepository userRepository;
    private final RecommendationRepository recommendationRepository;
    private final UserInterestProfileRepository profileRepository;
    private final UserRecommendationHistoryRepository historyRepository;
    private final ObjectMapper objectMapper;

    private static final List<QuizQuestion> QUESTIONS = List.of(
        new QuizQuestion(1, "What type of landscape excites you the most?",
            List.of("Mountains & Valleys", "Beaches & Coast", "Historic Cities", "Deserts & Plains")),
        new QuizQuestion(2, "What's your ideal travel pace?",
            List.of("Adventure-packed", "Relaxed & peaceful", "A mix of both")),
        new QuizQuestion(3, "What interests you most when traveling?",
            List.of("History & Heritage", "Food & Local Cuisine", "Nature & Wildlife", "Shopping & Markets")),
        new QuizQuestion(4, "How do you prefer to spend your evenings?",
            List.of("Local food streets", "Quiet nature spots", "Cultural shows & events", "Busy night markets")),
        new QuizQuestion(5, "What activities do you enjoy most?",
            List.of("Hiking & Trekking", "Sightseeing & monuments", "Water sports & beaches", "Museum & archaeology visits")),
        new QuizQuestion(6, "What kind of scenery do you want to photograph?",
            List.of("Snow-capped peaks & lakes", "Ancient ruins & architecture", "Markets & street life", "Sunsets & coastlines")),
        new QuizQuestion(7, "Which climate do you prefer?",
            List.of("Cool & mountainous", "Warm & coastal", "Moderate city climate", "I enjoy any climate")),
        new QuizQuestion(8, "Do you prefer popular tourist spots or hidden gems?",
            List.of("Well-known destinations", "Off-the-beaten-path places", "A bit of both")),
        new QuizQuestion(9, "What type of cultural experience appeals to you?",
            List.of("Ancient civilizations", "Local festivals & traditions", "Modern city culture", "Mountain village life")),
        new QuizQuestion(10, "What would you most like to bring home as a souvenir?",
            List.of("Handicrafts & art", "Local spices & food items", "Traditional clothing", "Natural stones & gems"))
    );

    @Autowired
    public InterestQuizServiceImpl(UserRepository userRepository,
                                   RecommendationRepository recommendationRepository,
                                   UserInterestProfileRepository profileRepository,
                                   UserRecommendationHistoryRepository historyRepository,
                                   ObjectMapper objectMapper) {
        this.userRepository = userRepository;
        this.recommendationRepository = recommendationRepository;
        this.profileRepository = profileRepository;
        this.historyRepository = historyRepository;
        this.objectMapper = objectMapper;
    }

    @Override
    public List<QuizQuestion> getQuestions() {
        return QUESTIONS;
    }

    @Override
    @Transactional
    public Map<String, Object> submitQuiz(QuizSubmission submission) throws Exception {
        String userId = submission.getUserId();
        UserEntity user = userRepository.findById(userId)
                .orElseThrow(() -> new Exception("User not found"));

        if (submission.getAnswers() == null || submission.getAnswers().size() < 10) {
            throw new Exception("Please answer all 10 questions");
        }

        Map<String, Integer> interestScores = computeInterestScores(submission.getAnswers());
        List<String> topInterests = interestScores.entrySet().stream()
                .sorted(Map.Entry.<String, Integer>comparingByValue().reversed())
                .limit(5)
                .map(Map.Entry::getKey)
                .collect(Collectors.toList());

        List<Recommendation> recommendations = matchRecommendations(interestScores, topInterests);

        String answersJson = objectMapper.writeValueAsString(submission.getAnswers());
        String interestsJson = objectMapper.writeValueAsString(interestScores);

        UserInterestProfileEntity profile = profileRepository.findByUserId(userId)
                .orElse(new UserInterestProfileEntity());
        if (profile.getId() == null) {
            profile.setId(UUID.randomUUID().toString());
        }
        profile.setUserId(userId);
        profile.setQuizAnswersJson(answersJson);
        profile.setInterestsJson(interestsJson);
        profile.setCompletedAt(System.currentTimeMillis());
        profileRepository.save(profile);

        saveRecommendationHistory(userId, recommendations);

        user.setQuizCompleted(true);
        userRepository.save(user);

        Map<String, Object> result = new HashMap<>();
        result.put("interests", topInterests);
        result.put("recommendations", recommendations);
        result.put("user", EntityMapper.toUser(user));
        return result;
    }

    @Override
    public boolean hasCompletedQuiz(String userId) {
        return userRepository.findById(userId)
                .map(UserEntity::isQuizCompleted)
                .orElse(false);
    }

    @Override
    public List<Recommendation> getRecommendationsForUser(String userId) {
        List<UserRecommendationHistoryEntity> latestBatch = historyRepository.findByUserIdOrderByCreatedAtDesc(userId);
        if (latestBatch.isEmpty()) {
            return List.of();
        }

        long latestTime = latestBatch.get(0).getCreatedAt();
        return latestBatch.stream()
                .filter(h -> h.getCreatedAt() == latestTime)
                .map(h -> {
                    Recommendation r = new Recommendation();
                    r.setId(h.getRecommendationId());
                    r.setName(h.getName());
                    r.setDescription(h.getDescription());
                    r.setRegion(h.getRegion());
                    r.setImageUrl(h.getImageUrl());
                    r.setMatchedInterests(new ArrayList<>(h.getMatchedInterests()));
                    return r;
                })
                .collect(Collectors.toList());
    }

    @Override
    public List<UserRecommendationHistory> getRecommendationHistory(String userId) {
        return historyRepository.findByUserIdOrderByCreatedAtDesc(userId).stream()
                .map(EntityMapper::toHistory)
                .collect(Collectors.toList());
    }

    private Map<String, Integer> computeInterestScores(List<QuizAnswer> answers) {
        Map<String, Integer> scores = new HashMap<>();
        for (QuizAnswer answer : answers) {
            List<String> interests = mapAnswerToInterests(answer.getQuestionId(), answer.getAnswer());
            for (String interest : interests) {
                scores.merge(interest, 1, Integer::sum);
            }
        }
        return scores;
    }

    private List<String> mapAnswerToInterests(int questionId, String answer) {
        if (answer == null) return List.of();

        return switch (questionId) {
            case 1 -> switch (answer) {
                case "Mountains & Valleys" -> List.of("mountains", "nature", "adventure", "photography");
                case "Beaches & Coast" -> List.of("beaches", "food", "relaxation");
                case "Historic Cities" -> List.of("cities", "culture", "history");
                case "Deserts & Plains" -> List.of("adventure", "nature", "photography");
                default -> List.of("culture");
            };
            case 2 -> switch (answer) {
                case "Adventure-packed" -> List.of("adventure", "mountains");
                case "Relaxed & peaceful" -> List.of("relaxation", "nature", "beaches");
                default -> List.of("culture", "cities");
            };
            case 3 -> switch (answer) {
                case "History & Heritage" -> List.of("history", "culture");
                case "Food & Local Cuisine" -> List.of("food", "culture", "cities");
                case "Nature & Wildlife" -> List.of("nature", "mountains", "adventure");
                case "Shopping & Markets" -> List.of("cities", "culture", "food");
                default -> List.of("culture");
            };
            case 4 -> switch (answer) {
                case "Local food streets" -> List.of("food", "culture", "cities");
                case "Quiet nature spots" -> List.of("nature", "relaxation", "mountains");
                case "Cultural shows & events" -> List.of("culture", "history");
                case "Busy night markets" -> List.of("cities", "food", "culture");
                default -> List.of("culture");
            };
            case 5 -> switch (answer) {
                case "Hiking & Trekking" -> List.of("adventure", "mountains", "nature");
                case "Sightseeing & monuments" -> List.of("history", "culture", "cities");
                case "Water sports & beaches" -> List.of("beaches", "adventure");
                case "Museum & archaeology visits" -> List.of("history", "culture");
                default -> List.of("culture");
            };
            case 6 -> switch (answer) {
                case "Snow-capped peaks & lakes" -> List.of("mountains", "photography", "nature");
                case "Ancient ruins & architecture" -> List.of("history", "culture", "photography");
                case "Markets & street life" -> List.of("cities", "food", "culture");
                case "Sunsets & coastlines" -> List.of("beaches", "photography", "relaxation");
                default -> List.of("photography");
            };
            case 7 -> switch (answer) {
                case "Cool & mountainous" -> List.of("mountains", "nature");
                case "Warm & coastal" -> List.of("beaches", "relaxation");
                case "Moderate city climate" -> List.of("cities", "culture");
                default -> List.of("culture", "nature");
            };
            case 8 -> switch (answer) {
                case "Well-known destinations" -> List.of("cities", "culture");
                case "Off-the-beaten-path places" -> List.of("adventure", "nature", "photography");
                default -> List.of("culture", "nature");
            };
            case 9 -> switch (answer) {
                case "Ancient civilizations" -> List.of("history", "culture");
                case "Local festivals & traditions" -> List.of("culture", "adventure");
                case "Modern city culture" -> List.of("cities", "food");
                case "Mountain village life" -> List.of("mountains", "culture", "nature");
                default -> List.of("culture");
            };
            case 10 -> switch (answer) {
                case "Handicrafts & art" -> List.of("culture", "cities");
                case "Local spices & food items" -> List.of("food", "culture");
                case "Traditional clothing" -> List.of("culture", "history");
                case "Natural stones & gems" -> List.of("nature", "mountains");
                default -> List.of("culture");
            };
            default -> List.of("culture");
        };
    }

    private List<Recommendation> matchRecommendations(Map<String, Integer> interestScores, List<String> topInterests) {
        List<RecommendationEntity> all = recommendationRepository.findAll();

        List<Recommendation> scored = all.stream()
                .map(entity -> {
                    Recommendation rec = EntityMapper.toRecommendation(entity);
                    int score = 0;
                    List<String> matched = new ArrayList<>();
                    for (String interest : entity.getInterests()) {
                        if (interestScores.containsKey(interest)) {
                            score += interestScores.get(interest);
                            matched.add(interest);
                        }
                    }
                    if (Boolean.TRUE.equals(entity.getFeatured())) {
                        score += 1;
                    }
                    rec.setMatchScore(score);
                    rec.setMatchedInterests(matched);
                    return rec;
                })
                .sorted(Comparator.comparingInt(Recommendation::getMatchScore).reversed()
                        .thenComparing(r -> Boolean.TRUE.equals(r.getFeatured()) ? 1 : 0, Comparator.reverseOrder()))
                .limit(4)
                .collect(Collectors.toList());

        if (scored.isEmpty() || scored.get(0).getMatchScore() == 0) {
            return all.stream()
                    .limit(4)
                    .map(EntityMapper::toRecommendation)
                    .collect(Collectors.toList());
        }
        return scored;
    }

    private void saveRecommendationHistory(String userId, List<Recommendation> recommendations) {
        long now = System.currentTimeMillis();
        for (Recommendation rec : recommendations) {
            UserRecommendationHistoryEntity history = new UserRecommendationHistoryEntity();
            history.setId(UUID.randomUUID().toString());
            history.setUserId(userId);
            history.setRecommendationId(rec.getId());
            history.setName(rec.getName());
            history.setDescription(rec.getDescription());
            history.setRegion(rec.getRegion());
            history.setImageUrl(rec.getImageUrl());
            history.setMatchedInterests(rec.getMatchedInterests() != null ? rec.getMatchedInterests() : List.of());
            history.setCreatedAt(now);
            historyRepository.save(history);
        }
    }
}
