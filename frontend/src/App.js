import { BrowserRouter as Router, Route, Routes } from 'react-router-dom';
import SignUp from './Components/SignUp';
import LogIn from './Components/signin';
import LandingPage from './Components/LandingPage';
import ExplorePakistan from './Components/userDashBoard';
import TravelHistory from './Components/TravelHistory';
import BudgetCalculator from './Components/budgetCalculator';
import Destinations from './Components/destinations';
import Souvenirs from './Components/souvenirs';
import Reports from './Components/reports';
import SafetyGuidelines from './Components/safetyGuidelines';
import AdminDashboard from './Components/adminDashBoard';
import AdminUsers from './Components/adminUsers';
import AdminDestinations from './Components/adminDestinations';
import AdminSouvenirs from './Components/adminSouvenirs';
import AdminSafetyGuidelines from './Components/adminSafetyGuidelines';
import InterestQuiz from './Components/InterestQuiz';
import React from 'react';

function App() {
  return (
    <Router>
      <Routes>
        <Route path="/" element={<LandingPage />} />
        <Route path="/signup" element={<SignUp />} />
        <Route path="/login" element={<LogIn />} />
        <Route path="/interest-quiz" element={<InterestQuiz />} />
        <Route path="/dashboard" element={<ExplorePakistan />} />
        <Route path="/dashBoard" element={<ExplorePakistan />} />
        <Route path="/history" element={<TravelHistory />} />
        <Route path="/budget" element={<BudgetCalculator />} />
        <Route path="/destinations" element={<Destinations />} />
        <Route path="/souvenirs" element={<Souvenirs />} />
        <Route path="/reports" element={<Reports />} />
        <Route path="/safety-guidelines" element={<SafetyGuidelines />} />
        <Route path="/adminDashBoard" element={<AdminDashboard />} />
        <Route path="/adminUsers" element={<AdminUsers />} />
        <Route path="/adminDestinations" element={<AdminDestinations />} />
        <Route path="/adminSouvenirs" element={<AdminSouvenirs />} />
        <Route path="/adminSafetyGuidelines" element={<AdminSafetyGuidelines />} />
        <Route path="*" element={<h1>404 Not Found</h1>} />
      </Routes>
    </Router>
  );
}

export default App;
