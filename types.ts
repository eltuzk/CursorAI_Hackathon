export enum Difficulty {
  Beginner = 'Beginner',
  Intermediate = 'Intermediate',
  Advanced = 'Advanced',
}

export enum NodeType {
  Concept = 'concept',
  Prerequisite = 'prerequisite',
  Goal = 'goal',
}

export interface Question {
  id: string;
  text: string;
  options: string[];
  correctIndex: number;
  explanation: string;
}

export interface QuizResult {
  score: number;
  total: number;
  date: string;
  topic: string;
}

export interface LearningStep {
  id: string;
  title: string;
  description: string;
  duration: string;
  completed: boolean;
  type: 'video' | 'article' | 'quiz' | 'project';
}

export interface LearningPath {
  topic: string;
  steps: LearningStep[];
}

export interface ConceptNode {
  id: string;
  label: string;
  description: string;
  masteryLevel: number; // 0-100
  prerequisites: string[]; // IDs of prerequisite nodes
  type?: string;
}

export interface UserStats {
  totalQuizzes: number;
  averageScore: number;
  streakDays: number;
  masteryByTopic: Record<string, number>;
  weakConcepts: string[];
}
