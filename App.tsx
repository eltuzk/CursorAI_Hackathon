import React from 'react';
import { HashRouter, Routes, Route, Navigate } from 'react-router-dom';
import { Layout } from './components/Layout';
import Dashboard from './features/Dashboard';
import Quiz from './features/Quiz';
import KnowledgeMap from './features/KnowledgeMap';
import LearningPath from './features/LearningPath';

const App: React.FC = () => {
  return (
    <HashRouter>
      <Layout>
        <Routes>
          <Route path="/" element={<Dashboard />} />
          <Route path="/quiz" element={<Quiz />} />
          <Route path="/map" element={<KnowledgeMap />} />
          <Route path="/path" element={<LearningPath />} />
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </Layout>
    </HashRouter>
  );
};

export default App;
