import React from 'react';
import { useStore } from '../store';
import { Card, CardContent, CardHeader, CardTitle, Button } from '../components/UIComponents';
import { RadarChart, PolarGrid, PolarAngleAxis, PolarRadiusAxis, Radar, ResponsiveContainer, LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip } from 'recharts';
import { BookOpen, Trophy, Target, AlertTriangle, ArrowRight } from 'lucide-react';
import { Link } from 'react-router-dom';

const Dashboard: React.FC = () => {
  const { userStats, currentTopic } = useStore();

  const radarData = Object.entries(userStats.masteryByTopic).map(([subject, A]) => ({
    subject,
    A,
    fullMark: 100,
  }));

  const progressData = [
    { day: 'Mon', score: 65 },
    { day: 'Tue', score: 70 },
    { day: 'Wed', score: 68 },
    { day: 'Thu', score: 75 },
    { day: 'Fri', score: 82 },
    { day: 'Sat', score: 85 },
    { day: 'Sun', score: 88 },
  ];

  return (
    <div className="space-y-6 animate-fade-in">
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
        <div>
          <h1 className="text-3xl font-bold text-slate-900">Welcome back, Scholar</h1>
          <p className="text-slate-500">You're making great progress in <span className="font-semibold text-indigo-600">{currentTopic}</span>.</p>
        </div>
        <div className="flex gap-3">
          <Link to="/quiz">
             <Button className="gap-2"><Trophy size={18} /> Take a Quiz</Button>
          </Link>
          <Link to="/path">
            <Button variant="outline" className="gap-2"><Target size={18} /> Continue Path</Button>
          </Link>
        </div>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        <Card>
          <CardContent className="flex items-center gap-4 py-6">
            <div className="p-3 bg-blue-100 text-blue-600 rounded-lg">
              <Trophy size={24} />
            </div>
            <div>
              <p className="text-sm text-slate-500">Average Score</p>
              <h4 className="text-2xl font-bold">{userStats.averageScore}%</h4>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="flex items-center gap-4 py-6">
            <div className="p-3 bg-green-100 text-green-600 rounded-lg">
              <Target size={24} />
            </div>
            <div>
              <p className="text-sm text-slate-500">Quizzes Taken</p>
              <h4 className="text-2xl font-bold">{userStats.totalQuizzes}</h4>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="flex items-center gap-4 py-6">
            <div className="p-3 bg-orange-100 text-orange-600 rounded-lg">
              <BookOpen size={24} />
            </div>
            <div>
              <p className="text-sm text-slate-500">Study Streak</p>
              <h4 className="text-2xl font-bold">{userStats.streakDays} Days</h4>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="flex items-center gap-4 py-6">
            <div className="p-3 bg-red-100 text-red-600 rounded-lg">
              <AlertTriangle size={24} />
            </div>
            <div>
              <p className="text-sm text-slate-500">Weakest Area</p>
              <h4 className="text-lg font-bold truncate max-w-[120px]" title={userStats.weakConcepts[0]}>{userStats.weakConcepts[0]}</h4>
            </div>
          </CardContent>
        </Card>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Mastery Chart */}
        <Card className="lg:col-span-1">
          <CardHeader>
            <CardTitle>Skill Mastery</CardTitle>
          </CardHeader>
          <CardContent className="h-[300px]">
            <ResponsiveContainer width="100%" height="100%">
              <RadarChart cx="50%" cy="50%" outerRadius="80%" data={radarData}>
                <PolarGrid stroke="#e2e8f0" />
                <PolarAngleAxis dataKey="subject" tick={{ fill: '#64748b', fontSize: 12 }} />
                <PolarRadiusAxis angle={30} domain={[0, 100]} tick={false} axisLine={false} />
                <Radar
                  name="Mastery"
                  dataKey="A"
                  stroke="#4f46e5"
                  fill="#6366f1"
                  fillOpacity={0.4}
                />
              </RadarChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>

        {/* Learning Progress */}
        <Card className="lg:col-span-2">
          <CardHeader>
            <CardTitle>Learning Velocity</CardTitle>
          </CardHeader>
          <CardContent className="h-[300px]">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={progressData}>
                <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" vertical={false} />
                <XAxis dataKey="day" axisLine={false} tickLine={false} tick={{fill: '#94a3b8'}} />
                <YAxis axisLine={false} tickLine={false} tick={{fill: '#94a3b8'}} />
                <Tooltip 
                  contentStyle={{ borderRadius: '8px', border: 'none', boxShadow: '0 4px 6px -1px rgb(0 0 0 / 0.1)' }}
                />
                <Line 
                  type="monotone" 
                  dataKey="score" 
                  stroke="#4f46e5" 
                  strokeWidth={3}
                  dot={{ r: 4, fill: '#4f46e5', strokeWidth: 2, stroke: '#fff' }}
                  activeDot={{ r: 6 }} 
                />
              </LineChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>
      </div>

      {/* Weak Concepts / Actionable Insights */}
      <Card>
        <CardHeader>
          <CardTitle>Focus Areas (Weak Concepts)</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            {userStats.weakConcepts.map((concept, idx) => (
              <div key={idx} className="flex items-center justify-between p-4 border border-slate-100 rounded-lg hover:border-indigo-100 hover:bg-indigo-50/50 transition-colors">
                <div className="flex items-center gap-3">
                  <div className="w-2 h-2 rounded-full bg-red-500"></div>
                  <span className="font-medium text-slate-700">{concept}</span>
                </div>
                <Button variant="ghost" size="sm" className="text-indigo-600">
                  Review <ArrowRight size={14} className="ml-1" />
                </Button>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>
    </div>
  );
};

export default Dashboard;
