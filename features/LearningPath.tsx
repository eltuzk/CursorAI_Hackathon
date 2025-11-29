import React, { useState } from 'react';
import { useStore } from '../store';
import { generateLearningPath } from '../services/geminiService';
import { Button, Card, Spinner, Input } from '../components/UIComponents';
import { CheckCircle, Circle, PlayCircle, FileText, HelpCircle, Layout } from 'lucide-react';

const LearningPath: React.FC = () => {
  const { currentTopic, activeLearningPath, setLearningPath, toggleStepCompletion } = useStore();
  const [loading, setLoading] = useState(false);
  const [duration, setDuration] = useState('2 weeks');

  const createPath = async () => {
    setLoading(true);
    try {
      const path = await generateLearningPath(currentTopic, duration);
      setLearningPath(path);
    } catch (e) {
      console.error(e);
    } finally {
      setLoading(false);
    }
  };

  const getIcon = (type: string) => {
    switch (type) {
        case 'video': return <PlayCircle size={20} />;
        case 'quiz': return <HelpCircle size={20} />;
        case 'project': return <Layout size={20} />;
        default: return <FileText size={20} />;
    }
  };

  return (
    <div className="max-w-4xl mx-auto space-y-8">
      <div className="flex flex-col md:flex-row justify-between items-end gap-4 bg-indigo-900 text-white p-8 rounded-2xl shadow-xl">
        <div className="space-y-2">
            <h1 className="text-3xl font-bold">Your Learning Path</h1>
            <p className="text-indigo-200">A personalized curriculum for <span className="font-semibold text-white">{currentTopic}</span>.</p>
        </div>
        <div className="flex items-end gap-2 bg-indigo-800/50 p-2 rounded-lg">
            <div className="w-48">
                <label className="text-xs text-indigo-300 ml-1">Duration Goal</label>
                <input 
                    type="text" 
                    value={duration} 
                    onChange={(e) => setDuration(e.target.value)} 
                    className="w-full bg-transparent border-b border-indigo-400 text-white focus:outline-none px-2 py-1"
                />
            </div>
            <Button onClick={createPath} disabled={loading} className="bg-white text-indigo-900 hover:bg-indigo-50">
               {loading ? <Spinner size="sm" /> : 'Generate Plan'}
            </Button>
        </div>
      </div>

      {!activeLearningPath && !loading && (
        <div className="text-center py-20 text-slate-400">
            <p>No active learning path found. Generate one above to get started.</p>
        </div>
      )}

      {loading && (
        <div className="py-20 flex justify-center">
            <Spinner size="lg" />
        </div>
      )}

      {activeLearningPath && !loading && (
        <div className="relative pl-8 border-l-2 border-slate-200 space-y-8">
            {activeLearningPath.steps.map((step, idx) => (
                <div key={step.id} className="relative group">
                    {/* Timeline Node */}
                    <button 
                        onClick={() => toggleStepCompletion(step.id)}
                        className={`absolute -left-[41px] top-4 w-6 h-6 rounded-full border-4 bg-white transition-colors
                            ${step.completed ? 'border-indigo-600' : 'border-slate-300 group-hover:border-indigo-400'}`}
                    >
                        {step.completed && <div className="w-full h-full bg-indigo-600 rounded-full transform scale-50" />}
                    </button>

                    <Card className={`transition-all duration-300 ${step.completed ? 'opacity-60 grayscale' : 'hover:shadow-md hover:-translate-y-1'}`}>
                        <div className="p-6 flex gap-4">
                            <div className={`p-3 rounded-lg h-fit ${step.completed ? 'bg-slate-100 text-slate-500' : 'bg-indigo-50 text-indigo-600'}`}>
                                {getIcon(step.type)}
                            </div>
                            <div className="flex-1 space-y-1">
                                <div className="flex justify-between items-start">
                                    <h3 className="font-semibold text-lg text-slate-900">{step.title}</h3>
                                    <span className="text-xs font-medium px-2 py-1 bg-slate-100 rounded text-slate-600">{step.duration}</span>
                                </div>
                                <p className="text-slate-600 text-sm leading-relaxed">{step.description}</p>
                                
                                <div className="pt-3 flex gap-2">
                                    {step.completed ? (
                                        <span className="flex items-center text-sm font-medium text-green-600 gap-1"><CheckCircle size={14}/> Completed</span>
                                    ) : (
                                        <Button size="sm" variant="outline" onClick={() => toggleStepCompletion(step.id)}>
                                            Mark Complete
                                        </Button>
                                    )}
                                    {!step.completed && step.type === 'quiz' && (
                                        <Button size="sm">Start Quiz</Button>
                                    )}
                                </div>
                            </div>
                        </div>
                    </Card>
                </div>
            ))}
        </div>
      )}
    </div>
  );
};

export default LearningPath;
