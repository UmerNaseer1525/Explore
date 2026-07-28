const { v4: uuidv4 } = require('uuid');
const { db, recommendationRow, userRow, parseJson } = require('./database');

const QUESTIONS = [
  { id: 1, question: 'What type of landscape excites you the most?', options: ['Mountains & Valleys', 'Beaches & Coast', 'Historic Cities', 'Deserts & Plains'] },
  { id: 2, question: "What's your ideal travel pace?", options: ['Adventure-packed', 'Relaxed & peaceful', 'A mix of both'] },
  { id: 3, question: 'What interests you most when traveling?', options: ['History & Heritage', 'Food & Local Cuisine', 'Nature & Wildlife', 'Shopping & Markets'] },
  { id: 4, question: 'How do you prefer to spend your evenings?', options: ['Local food streets', 'Quiet nature spots', 'Cultural shows & events', 'Busy night markets'] },
  { id: 5, question: 'What activities do you enjoy most?', options: ['Hiking & Trekking', 'Sightseeing & monuments', 'Water sports & beaches', 'Museum & archaeology visits'] },
  { id: 6, question: 'What kind of scenery do you want to photograph?', options: ['Snow-capped peaks & lakes', 'Ancient ruins & architecture', 'Markets & street life', 'Sunsets & coastlines'] },
  { id: 7, question: 'Which climate do you prefer?', options: ['Cool & mountainous', 'Warm & coastal', 'Moderate city climate', 'I enjoy any climate'] },
  { id: 8, question: 'Do you prefer popular tourist spots or hidden gems?', options: ['Well-known destinations', 'Off-the-beaten-path places', 'A bit of both'] },
  { id: 9, question: 'What type of cultural experience appeals to you?', options: ['Ancient civilizations', 'Local festivals & traditions', 'Modern city culture', 'Mountain village life'] },
  { id: 10, question: 'What would you most like to bring home as a souvenir?', options: ['Handicrafts & art', 'Local spices & food items', 'Traditional clothing', 'Natural stones & gems'] },
];

function mapAnswerToInterests(questionId, answer) {
  if (!answer) return ['culture'];
  const maps = {
    1: {
      'Mountains & Valleys': ['mountains', 'nature', 'adventure', 'photography'],
      'Beaches & Coast': ['beaches', 'food', 'relaxation'],
      'Historic Cities': ['cities', 'culture', 'history'],
      'Deserts & Plains': ['adventure', 'nature', 'photography'],
    },
    2: {
      'Adventure-packed': ['adventure', 'mountains'],
      'Relaxed & peaceful': ['relaxation', 'nature', 'beaches'],
      'A mix of both': ['culture', 'cities'],
    },
    3: {
      'History & Heritage': ['history', 'culture'],
      'Food & Local Cuisine': ['food', 'culture', 'cities'],
      'Nature & Wildlife': ['nature', 'mountains', 'adventure'],
      'Shopping & Markets': ['cities', 'culture', 'food'],
    },
    4: {
      'Local food streets': ['food', 'culture', 'cities'],
      'Quiet nature spots': ['nature', 'relaxation', 'mountains'],
      'Cultural shows & events': ['culture', 'history'],
      'Busy night markets': ['cities', 'food', 'culture'],
    },
    5: {
      'Hiking & Trekking': ['adventure', 'mountains', 'nature'],
      'Sightseeing & monuments': ['history', 'culture', 'cities'],
      'Water sports & beaches': ['beaches', 'adventure'],
      'Museum & archaeology visits': ['history', 'culture'],
    },
    6: {
      'Snow-capped peaks & lakes': ['mountains', 'photography', 'nature'],
      'Ancient ruins & architecture': ['history', 'culture', 'photography'],
      'Markets & street life': ['cities', 'food', 'culture'],
      'Sunsets & coastlines': ['beaches', 'photography', 'relaxation'],
    },
    7: {
      'Cool & mountainous': ['mountains', 'nature'],
      'Warm & coastal': ['beaches', 'relaxation'],
      'Moderate city climate': ['cities', 'culture'],
      'I enjoy any climate': ['culture', 'nature'],
    },
    8: {
      'Well-known destinations': ['cities', 'culture'],
      'Off-the-beaten-path places': ['adventure', 'nature', 'photography'],
      'A bit of both': ['culture', 'nature'],
    },
    9: {
      'Ancient civilizations': ['history', 'culture'],
      'Local festivals & traditions': ['culture', 'adventure'],
      'Modern city culture': ['cities', 'food'],
      'Mountain village life': ['mountains', 'culture', 'nature'],
    },
    10: {
      'Handicrafts & art': ['culture', 'cities'],
      'Local spices & food items': ['food', 'culture'],
      'Traditional clothing': ['culture', 'history'],
      'Natural stones & gems': ['nature', 'mountains'],
    },
  };
  return maps[questionId]?.[answer] || ['culture'];
}

function computeInterestScores(answers) {
  const scores = {};
  for (const { questionId, answer } of answers) {
    for (const interest of mapAnswerToInterests(questionId, answer)) {
      scores[interest] = (scores[interest] || 0) + 1;
    }
  }
  return scores;
}

function matchRecommendations(interestScores) {
  const all = db.prepare('SELECT * FROM recommendations').all();
  const scored = all.map(row => {
    const interests = parseJson(row.interests);
    let score = 0;
    const matched = [];
    for (const interest of interests) {
      if (interestScores[interest]) {
        score += interestScores[interest];
        matched.push(interest);
      }
    }
    if (row.featured) score += 1;
    return recommendationRow(row, { matchScore: score, matchedInterests: matched });
  }).sort((a, b) => b.matchScore - a.matchScore || (b.featured ? 1 : 0) - (a.featured ? 1 : 0)).slice(0, 4);

  if (!scored.length || scored[0].matchScore === 0) {
    return all.slice(0, 4).map(r => recommendationRow(r));
  }
  return scored;
}

function submitQuiz(userId, answers) {
  const user = db.prepare('SELECT * FROM users WHERE uid = ?').get(userId);
  if (!user) throw new Error('User not found');
  if (!answers || answers.length < 10) throw new Error('Please answer all 10 questions');

  const interestScores = computeInterestScores(answers);
  const topInterests = Object.entries(interestScores)
    .sort((a, b) => b[1] - a[1]).slice(0, 5).map(([k]) => k);

  const recommendations = matchRecommendations(interestScores);
  const now = Date.now();
  const profileId = uuidv4();

  const existing = db.prepare('SELECT id FROM user_interest_profiles WHERE user_id = ?').get(userId);
  if (existing) {
    db.prepare(`UPDATE user_interest_profiles SET quiz_answers_json=?, interests_json=?, completed_at=? WHERE user_id=?`)
      .run(JSON.stringify(answers), JSON.stringify(interestScores), now, userId);
  } else {
    db.prepare(`INSERT INTO user_interest_profiles (id, user_id, quiz_answers_json, interests_json, completed_at) VALUES (?,?,?,?,?)`)
      .run(profileId, userId, JSON.stringify(answers), JSON.stringify(interestScores), now);
  }

  for (const rec of recommendations) {
    db.prepare(`INSERT INTO user_recommendation_history (id, user_id, recommendation_id, name, description, region, image_url, matched_interests, created_at)
      VALUES (?,?,?,?,?,?,?,?,?)`).run(
      uuidv4(), userId, rec.id, rec.name, rec.description, rec.region, rec.imageUrl,
      JSON.stringify(rec.matchedInterests || []), now
    );
  }

  db.prepare('UPDATE users SET quiz_completed = 1 WHERE uid = ?').run(userId);
  const updatedUser = userRow(db.prepare('SELECT * FROM users WHERE uid = ?').get(userId));

  return { interests: topInterests, recommendations, user: updatedUser };
}

function getRecommendationsForUser(userId) {
  const rows = db.prepare('SELECT * FROM user_recommendation_history WHERE user_id = ? ORDER BY created_at DESC').all(userId);
  if (!rows.length) return [];
  const latestTime = rows[0].created_at;
  return rows.filter(r => r.created_at === latestTime).map(r => ({
    id: r.recommendation_id,
    name: r.name,
    description: r.description,
    region: r.region,
    imageUrl: r.image_url,
    matchedInterests: parseJson(r.matched_interests),
  }));
}

function getRecommendationHistory(userId) {
  return db.prepare('SELECT * FROM user_recommendation_history WHERE user_id = ? ORDER BY created_at DESC').all(userId)
    .map(r => ({
      id: r.id,
      userId: r.user_id,
      recommendationId: r.recommendation_id,
      name: r.name,
      description: r.description,
      region: r.region,
      imageUrl: r.image_url,
      matchedInterests: parseJson(r.matched_interests),
      createdAt: r.created_at,
    }));
}

function hasCompletedQuiz(userId) {
  const user = db.prepare('SELECT quiz_completed FROM users WHERE uid = ?').get(userId);
  return user ? !!user.quiz_completed : false;
}

module.exports = { QUESTIONS, submitQuiz, getRecommendationsForUser, getRecommendationHistory, hasCompletedQuiz, matchRecommendations };
