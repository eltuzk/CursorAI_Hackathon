import React, { useState, useEffect } from 'react';
import { useStore } from '../store';
import { generateQuiz } from '../services/geminiService';
import { Question, Difficulty } from '../types';
import { Card, CardContent, Button, Spinner, Badge } from '../components/UIComponents';
import { CheckCircle, XCircle, ChevronRight, RefreshCw, Award } from 'lucide-react';

const Quiz: React.FC = () => {
  const { currentTopic, addQuizResult } = useStore();
  const [loading, setLoading] = useState(false);
  const [questions, setQuestions] = useState<Question[]>([]);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [selectedOption, setSelectedOption] = useState<number | null>(null);
  const [showExplanation, setShowExplanation] = useState(false);
  const [score, setScore] = useState(0);
  const [completed, setCompleted] = useState(false);
  const [difficulty, setDifficulty] = useState<Difficulty>(Difficulty.Intermediate);

  const startQuiz = async () => {
    setLoading(true);
    setCompleted(false);
    setCurrentIndex(0);
    setScore(0);
    setQuestions([]);
    
    try {
      const qs = await generateQuiz(currentTopic, difficulty);
      setQuestions(qs);
    } catch (e) {
      console.error(e);
    } finally {
      setLoading(false);
    }
  };

  const handleAnswer = (index: number) => {
    if (selectedOption !== null) return;
    setSelectedOption(index);
    setShowExplanation(true);
    
    if (index === questions[currentIndex].correctIndex) {
      setScore(s => s + 1);
    }
  };

  const nextQuestion = () => {
    if (currentIndex < questions.length - 1) {
      setCurrentIndex(c => c + 1);
      setSelectedOption(null);
      setShowExplanation(false);
    } else {
      finishQuiz();
    }
  };

  const finishQuiz = () => {
    setCompleted(true);
    addQuizResult({
      score: Math.round((score / questions.length) * 100),
      total: questions.length,
      date: new Date().toISOString(),
      topic: currentTopic
    });
  };

  if (loading) {
    return (
      <div className="flex flex-col items-center justify-center h-[60vh] space-y-4">
        <Spinner size="lg" />
        <p className="text-slate-500 animate-pulse">Generating your personalized quiz about {currentTopic}...</p>
      </div>
    );
  }

  if (!questions.length && !completed) {
    return (
      <div className="flex flex-col items-center justify-center h-[60vh] space-y-6">
        <div className="p-4 bg-indigo-50 rounded-full text-indigo-600">
            <Award size={48} />
        </div>
        <h2 className="text-2xl font-bold text-slate-900">Ready to test your knowledge?</h2>
        <div className="flex gap-2">
            {Object.values(Difficulty).map((d) => (
                <button 
                    key={d}
                    onClick={() => setDifficulty(d)}
                    className={`px-4 py-2 rounded-full border ${difficulty === d ? 'bg-indigo-600 text-white border-indigo-600' : 'bg-white text-slate-600 border-slate-200 hover:border-indigo-300'}`}
                >
                    {d}
                </button>
            ))}
        </div>
        <Button size="lg" onClick={startQuiz}>Generate {difficulty} Quiz</Button>
      </div>
    );
  }

  if (completed) {
    const percentage = Math.round((score / questions.length) * 100);
    return (
      <Card className="max-w-2xl mx-auto mt-10 text-center p-8">
        <div className="flex justify-center mb-6">
            <div className="relative">
                <svg className="w-32 h-32 transform -rotate-90">
                    <circle cx="64" cy="64" r="60" stroke="#f1f5f9" strokeWidth="8" fill="none" />
                    <circle cx="64" cy="64" r="60" stroke={percentage > 70 ? "#22c55e" : "#f59e0b"} strokeWidth="8" fill="none" strokeDasharray={377} strokeDashoffset={377 - (377 * percentage) / 100} />
                </svg>
                <div className="absolute top-1/2 left-1/2 transform -translate-x-1/2 -translate-y-1/2 text-2xl font-bold">
                    {percentage}%
                </div>
            </div>
        </div>
        <h2 className="text-2xl font-bold text-slate-900 mb-2">Quiz Completed!</h2>
        <p className="text-slate-500 mb-8">You scored {score} out of {questions.length}</p>
        <div className="flex justify-center gap-4">
            <Button variant="outline" onClick={() => setQuestions([])}>Back to Menu</Button>
            <Button onClick={startQuiz} className="gap-2"><RefreshCw size={18} /> Try Another</Button>
        </div>
      </Card>
    );
  }

  const currentQ = questions[currentIndex];

  return (
    <div className="max-w-3xl mx-auto space-y-6">
      <div className="flex justify-between items-center mb-4">
        <span className="text-sm font-medium text-slate-500">Question {currentIndex + 1} of {questions.length}</span>
        <Badge>{difficulty}</Badge>
      </div>

      <Card>
        <CardContent className="space-y-6 pt-8">
          <h3 className="text-xl font-medium text-slate-900 leading-relaxed">
            {currentQ.text}
          </h3>

          <div className="space-y-3">
            {currentQ.options.map((option, idx) => {
              const isSelected = selectedOption === idx;
              const isCorrect = idx === currentQ.correctIndex;
              const showResult = selectedOption !== null;

              let btnClass = "w-full justify-start text-left p-4 h-auto border-2 border-slate-100 hover:bg-slate-50";
              
              if (showResult) {
                if (isCorrect) btnClass = "w-full justify-start text-left p-4 h-auto border-2 border-green-500 bg-green-50 text-green-700";
                else if (isSelected) btnClass = "w-full justify-start text-left p-4 h-auto border-2 border-red-500 bg-red-50 text-red-700";
                else btnClass = "w-full justify-start text-left p-4 h-auto border-2 border-slate-100 opacity-50";
              }

              return (
                <button
                  key={idx}
                  disabled={showResult}
                  onClick={() => handleAnswer(idx)}
                  className={`relative flex items-center rounded-xl transition-all ${btnClass}`}
                >
                  <span className="flex-1">{option}</span>
                  {showResult && isCorrect && <CheckCircle className="text-green-600 ml-2" size={20} />}
                  {showResult && isSelected && !isCorrect && <XCircle className="text-red-500 ml-2" size={20} />}
                </button>
              );
            })}
          </div>

          {showExplanation && (
            <div className="bg-indigo-50 p-4 rounded-lg border border-indigo-100 animate-fade-in">
              <p className="font-medium text-indigo-900 mb-1">Explanation:</p>
              <p className="text-indigo-700 text-sm leading-relaxed">{currentQ.explanation}</p>
            </div>
          )}
        </CardContent>
      </Card>

      <div className="flex justify-end">
        <Button 
            onClick={nextQuestion} 
            disabled={selectedOption === null}
            className="gap-2"
        >
            {currentIndex === questions.length - 1 ? 'Finish' : 'Next Question'} <ChevronRight size={18} />
        </Button>
      </div>
    </div>
  );
};

export default Quiz;
