import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { getStoredUser, setAuth, API_BASE_URL, authHeaders } from '../services/authService';
import './InterestQuiz.css';

const InterestQuiz = () => {
  const navigate = useNavigate();
  const user = getStoredUser();
  const [questions, setQuestions] = useState([]);
  const [currentStep, setCurrentStep] = useState(0);
  const [answers, setAnswers] = useState({});
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState(null);
  const [results, setResults] = useState(null);

  useEffect(() => {
    if (!user) {
      navigate('/login');
      return;
    }
    fetch(`${API_BASE_URL}/api/quiz/questions`)
      .then(res => res.json())
      .then(data => {
        setQuestions(data);
        setLoading(false);
      })
      .catch(() => {
        setError('Failed to load quiz questions.');
        setLoading(false);
      });
  }, [user, navigate]);

  const handleSelect = (questionId, option) => {
    setAnswers(prev => ({ ...prev, [questionId]: option }));
  };

  const handleNext = () => {
    if (!answers[questions[currentStep].id]) {
      setError('Please select an answer before continuing.');
      return;
    }
    setError(null);
    if (currentStep < questions.length - 1) {
      setCurrentStep(currentStep + 1);
    }
  };

  const handleBack = () => {
    setError(null);
    if (currentStep > 0) setCurrentStep(currentStep - 1);
  };

  const handleSubmit = async () => {
    if (!answers[questions[currentStep].id]) {
      setError('Please select an answer before submitting.');
      return;
    }
    setSubmitting(true);
    setError(null);

    const payload = {
      userId: user.uid,
      answers: questions.map(q => ({
        questionId: q.id,
        answer: answers[q.id],
      })),
    };

    try {
      const res = await fetch(`${API_BASE_URL}/api/quiz/submit`, {
        method: 'POST',
        headers: authHeaders(),
        body: JSON.stringify(payload),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.message || 'Failed to submit quiz');

      setAuth(data.user, localStorage.getItem('token'));
      setResults(data);
    } catch (err) {
      setError(err.message);
    } finally {
      setSubmitting(false);
    }
  };

  const progress = questions.length ? ((currentStep + 1) / questions.length) * 100 : 0;

  if (loading) {
    return (
      <div className="quiz-page">
        <div className="quiz-card"><p>Loading your travel preference quiz...</p></div>
      </div>
    );
  }

  if (results) {
    return (
      <div className="quiz-page">
        <div className="quiz-results-card">
          <h1>Your Personalized Recommendations</h1>
          <p className="quiz-subtitle">
            Based on your interests: {results.interests?.join(', ')}
          </p>
          <div className="quiz-results-grid">
            {results.recommendations?.map(rec => (
              <div key={rec.id} className="quiz-result-item">
                <h3>{rec.name}</h3>
                <span className="quiz-region">{rec.region}</span>
                <p>{rec.description}</p>
                {rec.matchedInterests?.length > 0 && (
                  <div className="quiz-tags">
                    {rec.matchedInterests.map(tag => (
                      <span key={tag} className="quiz-tag">{tag}</span>
                    ))}
                  </div>
                )}
              </div>
            ))}
          </div>
          <p className="quiz-note">These recommendations have been saved to your account history.</p>
          <button className="quiz-btn primary" onClick={() => navigate('/dashboard')}>
            Go to Dashboard
          </button>
        </div>
      </div>
    );
  }

  const question = questions[currentStep];

  return (
    <div className="quiz-page">
      <div className="quiz-card">
        <div className="quiz-header">
          <h1>Travel Interest Survey</h1>
          <p>Tell us about your travel preferences — question {currentStep + 1} of {questions.length}</p>
        </div>

        <div className="quiz-progress-bar">
          <div className="quiz-progress-fill" style={{ width: `${progress}%` }} />
        </div>

        {question && (
          <div className="quiz-question-block">
            <h2>{question.question}</h2>
            <div className="quiz-options">
              {question.options.map(option => (
                <label
                  key={option}
                  className={`quiz-option ${answers[question.id] === option ? 'selected' : ''}`}
                >
                  <input
                    type="radio"
                    name={`q-${question.id}`}
                    value={option}
                    checked={answers[question.id] === option}
                    onChange={() => handleSelect(question.id, option)}
                  />
                  <span>{option}</span>
                </label>
              ))}
            </div>
          </div>
        )}

        {error && <p className="quiz-error">{error}</p>}

        <div className="quiz-nav">
          <button className="quiz-btn secondary" onClick={handleBack} disabled={currentStep === 0}>
            Back
          </button>
          {currentStep < questions.length - 1 ? (
            <button className="quiz-btn primary" onClick={handleNext}>Next</button>
          ) : (
            <button className="quiz-btn primary" onClick={handleSubmit} disabled={submitting}>
              {submitting ? 'Submitting...' : 'See My Recommendations'}
            </button>
          )}
        </div>
      </div>
    </div>
  );
};

export default InterestQuiz;
