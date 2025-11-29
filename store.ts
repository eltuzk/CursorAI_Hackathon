import { create } from 'zustand';
import { QuizResult, UserStats, LearningPath, ConceptNode } from './types';

interface AppState {
  currentTopic: string;
  userStats: UserStats;
  quizHistory: QuizResult[];
  activeLearningPath: LearningPath | null;
  knowledgeGraphNodes: ConceptNode[];
  
  setCurrentTopic: (topic: string) => void;
  addQuizResult: (result: QuizResult) => void;
  setLearningPath: (path: LearningPath) => void;
  setKnowledgeGraph: (nodes: ConceptNode[]) => void;
  toggleStepCompletion: (stepId: string) => void;
}

// Mock initial data
const initialStats: UserStats = {
  totalQuizzes: 12,
  averageScore: 78,
  streakDays: 4,
  masteryByTopic: {
    'React': 85,
    'TypeScript': 60,
    'Node.js': 45,
    'CSS': 90,
    'Gemini API': 30,
  },
  weakConcepts: ['Generics', 'useEffect dependencies', 'Graph Algorithms'],
};

export const useStore = create<AppState>((set) => ({
  currentTopic: 'React',
  userStats: initialStats,
  quizHistory: [],
  activeLearningPath: null,
  knowledgeGraphNodes: [],

  setCurrentTopic: (topic) => set({ currentTopic: topic }),
  
  addQuizResult: (result) => set((state) => ({
    quizHistory: [result, ...state.quizHistory],
    userStats: {
      ...state.userStats,
      totalQuizzes: state.userStats.totalQuizzes + 1,
      // Simple moving average update
      averageScore: Math.round(((state.userStats.averageScore * state.userStats.totalQuizzes) + result.score) / (state.userStats.totalQuizzes + 1)),
    }
  })),

  setLearningPath: (path) => set({ activeLearningPath: path }),
  
  setKnowledgeGraph: (nodes) => set({ knowledgeGraphNodes: nodes }),
  
  toggleStepCompletion: (stepId) => set((state) => {
    if (!state.activeLearningPath) return {};
    const updatedSteps = state.activeLearningPath.steps.map(step => 
      step.id === stepId ? { ...step, completed: !step.completed } : step
    );
    return { activeLearningPath: { ...state.activeLearningPath, steps: updatedSteps } };
  }),
}));
