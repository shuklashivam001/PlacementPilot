import { Route, Routes } from 'react-router-dom';
import ProtectedRoute from './components/ProtectedRoute.jsx';
import MainLayout from './layouts/MainLayout.jsx';
import DashboardPage from './pages/DashboardPage.jsx';
import JobAnalysisPage from './pages/JobAnalysisPage.jsx';
import LoginPage from './pages/LoginPage.jsx';
import NotFoundPage from './pages/NotFoundPage.jsx';
import RegisterPage from './pages/RegisterPage.jsx';
import ResumeAnalysisPage from './pages/ResumeAnalysisPage.jsx';
import AssessmentPage from './pages/Assessment.jsx';
import AssessmentResultPage from './pages/AssessmentResult.jsx';
import InterviewPage from './pages/InterviewPage.jsx';
import LearningAssistantPage from './pages/LearningAssistantPage.jsx';
import PlannerPage from './pages/PlannerPage.jsx';
import CodingList from './pages/CodingList.jsx';
import CodingProblem from './pages/CodingProblem.jsx';

function App() {
  return (
    <Routes>
      <Route path="/login" element={<LoginPage />} />
      <Route path="/register" element={<RegisterPage />} />
      <Route element={<ProtectedRoute />}>
        <Route element={<MainLayout />}>
          <Route path="/" element={<DashboardPage />} />
          <Route path="/jobs/analyze" element={<JobAnalysisPage />} />
          <Route path="/resume/analyze" element={<ResumeAnalysisPage />} />
          <Route path="/assessments" element={<AssessmentPage />} />
          <Route path="/assessments/:attemptId/result" element={<AssessmentResultPage />} />
          <Route path="/coding" element={<CodingList />} />
          <Route path="/coding/:slug" element={<CodingProblem />} />
          <Route path="/interviews" element={<InterviewPage />} />
          <Route path="/learning" element={<LearningAssistantPage />} />
          <Route path="/planner" element={<PlannerPage />} />
        </Route>
      </Route>
      <Route path="*" element={<NotFoundPage />} />
    </Routes>
  );
}

export default App;
