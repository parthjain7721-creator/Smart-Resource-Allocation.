import { useState, useMemo } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';
import { useNeeds } from '../contexts/NeedsContext';
import { useToast } from '../contexts/ToastContext';
import NeedCard from '../components/needs/NeedCard';
import StatCounter from '../components/common/StatCounter';
import { SkeletonTable } from '../components/common/SkeletonLoader';
import { CATEGORY_ICONS, URGENCY_COLORS, DEMO_COORDINATOR } from '../utils/seedData';
import {
  PlusCircle, BarChart3, Trophy, FileDown, X,
  Edit, Trash2, CheckCircle, Eye, TrendingUp, Users, Clock, AlertCircle
} from 'lucide-react';
import { Chart as ChartJS, ArcElement, Tooltip, Legend, CategoryScale, LinearScale, PointElement, LineElement, BarElement } from 'chart.js';
import { Doughnut, Line, Bar } from 'react-chartjs-2';

ChartJS.register(ArcElement, Tooltip, Legend, CategoryScale, LinearScale, PointElement, LineElement, BarElement);

export default function CoordinatorDashboard() {
  const navigate = useNavigate();
  const { userProfile } = useAuth();
  const { needs, loading, deleteNeed, resolveNeed } = useNeeds();
  const toast = useToast();

  const profile = userProfile || DEMO_COORDINATOR;
  const [activeTab, setActiveTab] = useState('needs');
  const [showPostDrawer, setShowPostDrawer] = useState(false);

  const myNeeds = needs;
  const openNeeds = myNeeds.filter(n => n.status === 'Open');
  const inProgressNeeds = myNeeds.filter(n => n.status === 'In Progress');
  const resolvedNeeds = myNeeds.filter(n => n.status === 'Resolved');

  // Analytics data
  const categoryData = useMemo(() => {
    const counts = {};
    myNeeds.forEach(n => { counts[n.category] = (counts[n.category] || 0) + 1; });
    return {
      labels: Object.keys(counts),
      datasets: [{
        data: Object.values(counts),
        backgroundColor: ['#EA4335', '#1A73E8', '#34A853', '#FBBC04', '#FF6D00', '#9C27B0', '#00BCD4', '#795548'],
        borderWidth: 0,
        borderRadius: 4,
      }],
    };
  }, [myNeeds]);

  const trendData = useMemo(() => {
    const last7 = Array.from({ length: 7 }, (_, i) => {
      const d = new Date();
      d.setDate(d.getDate() - (6 - i));
      return d.toLocaleDateString('en', { weekday: 'short' });
    });
    return {
      labels: last7,
      datasets: [{
        label: 'Needs Posted',
        data: [3, 5, 2, 8, 4, 6, myNeeds.length],
        borderColor: '#1A73E8',
        backgroundColor: 'rgba(26, 115, 232, 0.1)',
        fill: true,
        tension: 0.4,
        pointRadius: 4,
        pointBackgroundColor: '#1A73E8',
      }],
    };
  }, [myNeeds]);

  const responseData = useMemo(() => ({
    labels: ['< 1hr', '1-3hr', '3-6hr', '6-12hr', '12-24hr', '> 24hr'],
    datasets: [{
      label: 'Volunteer Response Time',
      data: [12, 8, 5, 3, 2, 1],
      backgroundColor: '#34A853',
      borderRadius: 8,
    }],
  }), []);

  const handleResolve = async (needId) => {
    await resolveNeed(needId);
    toast.success('Need marked as resolved! ✓');
  };

  const handleDelete = async (needId) => {
    await deleteNeed(needId);
    toast.info('Need deleted');
  };

  const handleExportPDF = () => {
    toast.info('PDF export requires jsPDF — feature ready for production');
  };

  const leaderboard = [
    { name: 'Alex Johnson', tasks: 24, avatar: '🏆' },
    { name: 'Riya Patel', tasks: 19, avatar: '🥈' },
    { name: 'Amit Kumar', tasks: 17, avatar: '🥉' },
    { name: 'Sneha Gupta', tasks: 14, avatar: '4' },
    { name: 'Vikram Singh', tasks: 12, avatar: '5' },
    { name: 'Meera Devi', tasks: 11, avatar: '6' },
    { name: 'Rohit Sharma', tasks: 9, avatar: '7' },
    { name: 'Kavita Nair', tasks: 8, avatar: '8' },
    { name: 'Pradeep Joshi', tasks: 7, avatar: '9' },
    { name: 'Ananya Das', tasks: 5, avatar: '10' },
  ];

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="font-heading text-2xl md:text-3xl font-bold text-text-primary">
            Coordinator Dashboard
          </h1>
          <p className="text-text-muted mt-1">{profile.organizationName || 'Organization'} • {profile.operatingArea || 'All Areas'}</p>
        </div>
        <div className="flex items-center gap-3">
          <button onClick={handleExportPDF} className="btn-secondary flex items-center gap-2 !text-xs">
            <FileDown className="w-4 h-4" />
            Export PDF
          </button>
          <button onClick={() => navigate('/needs/new')} className="btn-primary flex items-center gap-2">
            <PlusCircle className="w-4 h-4" />
            Post New Need
          </button>
        </div>
      </div>

      {/* Stat Counters */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        {[
          { end: myNeeds.length, label: 'Total Posted', icon: AlertCircle, color: 'text-primary', bgColor: 'bg-blue-50' },
          { end: openNeeds.length, label: 'Open', icon: Clock, color: 'text-deep-orange', bgColor: 'bg-orange-50' },
          { end: inProgressNeeds.length, label: 'In Progress', icon: TrendingUp, color: 'text-accent', bgColor: 'bg-amber-50' },
          { end: resolvedNeeds.length, label: 'Resolved', icon: CheckCircle, color: 'text-secondary', bgColor: 'bg-green-50' },
        ].map((stat, i) => (
          <motion.div
            key={i}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: i * 0.1 }}
            className="card-base p-5"
          >
            <div className={`w-10 h-10 rounded-xl ${stat.bgColor} flex items-center justify-center mb-3`}>
              <stat.icon className={`w-5 h-5 ${stat.color}`} />
            </div>
            <StatCounter end={stat.end} label={stat.label} color={stat.color} duration={1500} />
          </motion.div>
        ))}
      </div>

      {/* Tabs */}
      <div className="flex gap-1 bg-gray-100 p-1 rounded-xl w-fit">
        {[
          { key: 'needs', label: 'Manage Needs', icon: AlertCircle },
          { key: 'analytics', label: 'Analytics', icon: BarChart3 },
          { key: 'leaderboard', label: 'Leaderboard', icon: Trophy },
        ].map(tab => (
          <button
            key={tab.key}
            onClick={() => setActiveTab(tab.key)}
            className={`flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-medium transition-all ${
              activeTab === tab.key
                ? 'bg-white shadow-sm text-text-primary'
                : 'text-text-muted hover:text-text-primary'
            }`}
          >
            <tab.icon className="w-4 h-4" />
            {tab.label}
          </button>
        ))}
      </div>

      {/* Tab Content */}
      <AnimatePresence mode="wait">
        {activeTab === 'needs' && (
          <motion.div
            key="needs"
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }}
          >
            {loading ? (
              <div className="card-base p-6"><SkeletonTable /></div>
            ) : (
              <div className="card-base overflow-hidden">
                <div className="overflow-x-auto">
                  <table className="w-full text-sm">
                    <thead>
                      <tr className="border-b border-border bg-bg-gray">
                        <th className="text-left p-4 font-semibold text-text-muted">Need</th>
                        <th className="text-left p-4 font-semibold text-text-muted">Category</th>
                        <th className="text-center p-4 font-semibold text-text-muted">Urgency</th>
                        <th className="text-center p-4 font-semibold text-text-muted">Volunteers</th>
                        <th className="text-center p-4 font-semibold text-text-muted">Status</th>
                        <th className="text-right p-4 font-semibold text-text-muted">Actions</th>
                      </tr>
                    </thead>
                    <tbody>
                      {myNeeds.map((need, i) => (
                        <motion.tr
                          key={need.id}
                          initial={{ opacity: 0 }}
                          animate={{ opacity: 1 }}
                          transition={{ delay: i * 0.03 }}
                          className="border-b border-border/50 hover:bg-bg-gray/50 transition-colors"
                        >
                          <td className="p-4">
                            <div className="flex items-center gap-3">
                              <span className="text-lg">{CATEGORY_ICONS[need.category]}</span>
                              <div>
                                <p className="font-medium text-text-primary line-clamp-1 max-w-[200px]">{need.title}</p>
                                <p className="text-xs text-text-muted">{need.location?.address}</p>
                              </div>
                            </div>
                          </td>
                          <td className="p-4">
                            <span className="text-xs font-medium text-text-muted bg-gray-100 px-2 py-1 rounded-full">
                              {need.category}
                            </span>
                          </td>
                          <td className="p-4 text-center">
                            <div
                              className="w-9 h-9 rounded-full flex items-center justify-center text-white text-xs font-bold mx-auto"
                              style={{ backgroundColor: URGENCY_COLORS[need.urgencyLevel] }}
                            >
                              {need.urgencyScore}
                            </div>
                          </td>
                          <td className="p-4 text-center">
                            <span className="text-sm text-text-primary">
                              {(need.volunteersAssigned || []).length}/{need.volunteersNeeded}
                            </span>
                          </td>
                          <td className="p-4 text-center">
                            <span className={`
                              ${need.status === 'Open' ? 'status-open' : ''}
                              ${need.status === 'In Progress' ? 'status-in-progress' : ''}
                              ${need.status === 'Resolved' ? 'status-resolved' : ''}
                            `}>
                              {need.status}
                            </span>
                          </td>
                          <td className="p-4">
                            <div className="flex items-center justify-end gap-1">
                              <button
                                onClick={() => navigate(`/needs/${need.id}`)}
                                className="p-2 rounded-lg hover:bg-gray-100 text-text-muted hover:text-primary transition-colors"
                                title="View"
                              >
                                <Eye className="w-4 h-4" />
                              </button>
                              <button
                                onClick={() => navigate(`/needs/${need.id}/edit`)}
                                className="p-2 rounded-lg hover:bg-gray-100 text-text-muted hover:text-primary transition-colors"
                                title="Edit"
                              >
                                <Edit className="w-4 h-4" />
                              </button>
                              {need.status !== 'Resolved' && (
                                <button
                                  onClick={() => handleResolve(need.id)}
                                  className="p-2 rounded-lg hover:bg-green-50 text-text-muted hover:text-secondary transition-colors"
                                  title="Mark Resolved"
                                >
                                  <CheckCircle className="w-4 h-4" />
                                </button>
                              )}
                              <button
                                onClick={() => handleDelete(need.id)}
                                className="p-2 rounded-lg hover:bg-red-50 text-text-muted hover:text-danger transition-colors"
                                title="Delete"
                              >
                                <Trash2 className="w-4 h-4" />
                              </button>
                            </div>
                          </td>
                        </motion.tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            )}
          </motion.div>
        )}

        {activeTab === 'analytics' && (
          <motion.div
            key="analytics"
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }}
            className="grid md:grid-cols-2 lg:grid-cols-3 gap-6"
          >
            <div className="card-base p-6">
              <h3 className="font-heading font-bold text-sm text-text-primary mb-4">Needs by Category</h3>
              <div className="aspect-square max-w-[250px] mx-auto">
                <Doughnut data={categoryData} options={{ plugins: { legend: { position: 'bottom', labels: { boxWidth: 12, padding: 12, font: { size: 11 } } } }, cutout: '65%' }} />
              </div>
            </div>
            <div className="card-base p-6">
              <h3 className="font-heading font-bold text-sm text-text-primary mb-4">Needs Trend (7 Days)</h3>
              <Line data={trendData} options={{ scales: { y: { beginAtZero: true, grid: { color: '#f0f0f0' } }, x: { grid: { display: false } } }, plugins: { legend: { display: false } } }} />
            </div>
            <div className="card-base p-6">
              <h3 className="font-heading font-bold text-sm text-text-primary mb-4">Volunteer Response Time</h3>
              <Bar data={responseData} options={{ scales: { y: { beginAtZero: true, grid: { color: '#f0f0f0' } }, x: { grid: { display: false } } }, plugins: { legend: { display: false } } }} />
            </div>
          </motion.div>
        )}

        {activeTab === 'leaderboard' && (
          <motion.div
            key="leaderboard"
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }}
          >
            <div className="card-base overflow-hidden">
              <div className="p-5 border-b border-border">
                <h3 className="font-heading font-bold text-lg text-text-primary flex items-center gap-2">
                  <Trophy className="w-5 h-5 text-accent" />
                  Top Volunteers This Month
                </h3>
              </div>
              <div className="divide-y divide-border/50">
                {leaderboard.map((vol, i) => (
                  <motion.div
                    key={i}
                    initial={{ opacity: 0, x: -20 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ delay: i * 0.05 }}
                    className="flex items-center gap-4 p-4 hover:bg-bg-gray/50 transition-colors"
                  >
                    <span className={`w-8 h-8 rounded-full flex items-center justify-center text-sm font-bold ${
                      i === 0 ? 'bg-amber-100 text-amber-700' :
                      i === 1 ? 'bg-gray-200 text-gray-600' :
                      i === 2 ? 'bg-orange-100 text-orange-700' :
                      'bg-gray-100 text-text-muted'
                    }`}>
                      {vol.avatar}
                    </span>
                    <div className="flex-1">
                      <p className="font-medium text-text-primary text-sm">{vol.name}</p>
                    </div>
                    <div className="text-right">
                      <span className="font-heading font-bold text-primary">{vol.tasks}</span>
                      <span className="text-text-muted text-xs ml-1">tasks</span>
                    </div>
                  </motion.div>
                ))}
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
