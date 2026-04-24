import { useState, useMemo } from 'react';
import { motion } from 'framer-motion';
import { useAuth } from '../contexts/AuthContext';
import { useNeeds } from '../contexts/NeedsContext';
import { useToast } from '../contexts/ToastContext';
import { useSmartMatch } from '../hooks/useSmartMatch';
import NeedCard from '../components/needs/NeedCard';
import { SkeletonCard } from '../components/common/SkeletonLoader';
import { CATEGORY_OPTIONS, DEMO_VOLUNTEER } from '../utils/seedData';
import { Zap, Filter, Map, LayoutGrid, AlertTriangle, ClipboardCheck } from 'lucide-react';

const URGENCY_FILTERS = ['All', 'Critical', 'High', 'Medium', 'Low'];

export default function VolunteerDashboard() {
  const { userProfile } = useAuth();
  const { needs, loading, claimNeed } = useNeeds();
  const toast = useToast();

  const profile = userProfile || DEMO_VOLUNTEER;
  const smartMatches = useSmartMatch(profile, needs);

  const [selectedCategory, setSelectedCategory] = useState('All');
  const [selectedUrgency, setSelectedUrgency] = useState('All');
  const [viewMode, setViewMode] = useState('grid');

  const filteredNeeds = useMemo(() => {
    return needs.filter(n => {
      if (n.status === 'Resolved') return false;
      if (selectedCategory !== 'All' && n.category !== selectedCategory) return false;
      if (selectedUrgency !== 'All' && n.urgencyLevel !== selectedUrgency) return false;
      return true;
    });
  }, [needs, selectedCategory, selectedUrgency]);

  const myTasks = needs.filter(n =>
    (n.volunteersAssigned || []).includes(profile.uid)
  );

  const handleClaim = async (needId) => {
    try {
      await claimNeed(needId, profile.uid);
      toast.success('Task claimed successfully! 🎉');
    } catch (err) {
      toast.error('Failed to claim task');
    }
  };

  const criticalCount = needs.filter(n => n.urgencyLevel === 'Critical' && n.status !== 'Resolved').length;

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="font-heading text-2xl md:text-3xl font-bold text-text-primary">
            Welcome back, {profile.displayName?.split(' ')[0] || 'Volunteer'}! 👋
          </h1>
          <p className="text-text-muted mt-1">Here's what's happening in your community.</p>
        </div>
        {criticalCount > 0 && (
          <motion.div
            initial={{ scale: 0 }}
            animate={{ scale: 1 }}
            className="flex items-center gap-2 bg-danger/10 text-danger px-4 py-2 rounded-xl font-medium text-sm"
          >
            <AlertTriangle className="w-4 h-4" />
            {criticalCount} critical {criticalCount === 1 ? 'need' : 'needs'} near you!
          </motion.div>
        )}
      </div>

      {/* Smart Matches */}
      {smartMatches.length > 0 && (
        <section>
          <div className="flex items-center gap-2 mb-4">
            <div className="w-8 h-8 rounded-lg bg-primary/10 flex items-center justify-center">
              <Zap className="w-4 h-4 text-primary" />
            </div>
            <h2 className="font-heading font-bold text-lg text-text-primary">Smart Matches For You</h2>
          </div>
          <div className="grid md:grid-cols-3 gap-4">
            {smartMatches.map((match, i) => (
              <motion.div
                key={match.need.id}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: i * 0.1 }}
              >
                <NeedCard
                  need={match.need}
                  matchPercentage={match.matchPercentage}
                  onClaim={handleClaim}
                />
              </motion.div>
            ))}
          </div>
        </section>
      )}

      {/* Filter Bar */}
      <div className="card-base p-4">
        <div className="flex flex-col md:flex-row md:items-center gap-4">
          <div className="flex items-center gap-2 text-text-muted text-sm">
            <Filter className="w-4 h-4" />
            <span className="font-medium">Filters:</span>
          </div>

          {/* Category pills */}
          <div className="flex flex-wrap gap-2 flex-1">
            {['All', ...CATEGORY_OPTIONS].map(cat => (
              <button
                key={cat}
                onClick={() => setSelectedCategory(cat)}
                className={`px-3 py-1 rounded-full text-xs font-medium transition-all ${
                  selectedCategory === cat
                    ? 'bg-primary text-white'
                    : 'bg-gray-100 text-text-muted hover:bg-gray-200'
                }`}
              >
                {cat}
              </button>
            ))}
          </div>

          {/* View toggle */}
          <div className="flex items-center gap-1 bg-gray-100 p-1 rounded-lg">
            <button
              onClick={() => setViewMode('grid')}
              className={`p-1.5 rounded-md transition-all ${viewMode === 'grid' ? 'bg-white shadow-sm' : 'text-text-muted'}`}
            >
              <LayoutGrid className="w-4 h-4" />
            </button>
            <button
              onClick={() => setViewMode('map')}
              className={`p-1.5 rounded-md transition-all ${viewMode === 'map' ? 'bg-white shadow-sm' : 'text-text-muted'}`}
            >
              <Map className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* Urgency filters */}
        <div className="flex gap-2 mt-3">
          {URGENCY_FILTERS.map(urg => (
            <button
              key={urg}
              onClick={() => setSelectedUrgency(urg)}
              className={`px-3 py-1 rounded-full text-xs font-medium transition-all ${
                selectedUrgency === urg
                  ? 'bg-primary text-white'
                  : 'bg-gray-100 text-text-muted hover:bg-gray-200'
              }`}
            >
              {urg}
            </button>
          ))}
        </div>
      </div>

      {/* Main content */}
      <div className="flex gap-6">
        {/* Needs grid */}
        <div className="flex-1">
          {loading ? (
            <div className="grid md:grid-cols-2 gap-4">
              {[1, 2, 3, 4].map(i => <SkeletonCard key={i} />)}
            </div>
          ) : filteredNeeds.length === 0 ? (
            <div className="card-base p-12 text-center">
              <div className="w-16 h-16 rounded-full bg-gray-100 flex items-center justify-center mx-auto mb-4">
                <ClipboardCheck className="w-8 h-8 text-text-muted" />
              </div>
              <h3 className="font-heading font-bold text-lg text-text-primary mb-2">No needs found</h3>
              <p className="text-text-muted text-sm">Try adjusting your filters or check back later.</p>
            </div>
          ) : (
            <motion.div
              initial="hidden"
              animate="visible"
              variants={{ visible: { transition: { staggerChildren: 0.05 } } }}
              className="grid md:grid-cols-2 gap-4"
            >
              {filteredNeeds.map(need => (
                <motion.div
                  key={need.id}
                  variants={{ hidden: { opacity: 0, y: 20 }, visible: { opacity: 1, y: 0 } }}
                >
                  <NeedCard need={need} onClaim={handleClaim} />
                </motion.div>
              ))}
            </motion.div>
          )}
        </div>

        {/* Sidebar: My Tasks */}
        <aside className="hidden lg:block w-72 flex-shrink-0">
          <div className="card-base p-4 sticky top-20">
            <h3 className="font-heading font-bold text-sm text-text-primary mb-3 flex items-center gap-2">
              <ClipboardCheck className="w-4 h-4 text-primary" />
              My Active Tasks ({myTasks.length})
            </h3>
            {myTasks.length === 0 ? (
              <p className="text-text-muted text-xs">No tasks claimed yet. Browse and claim tasks on the left!</p>
            ) : (
              <div className="space-y-2">
                {myTasks.map(task => (
                  <div key={task.id} className="p-3 rounded-lg bg-bg-gray hover:bg-gray-100 transition-colors cursor-pointer">
                    <p className="text-sm font-medium text-text-primary line-clamp-1">{task.title}</p>
                    <div className="flex items-center justify-between mt-1.5">
                      <span className="text-xs text-text-muted">{task.category}</span>
                      <span className={`
                        ${task.status === 'Open' ? 'status-open' : ''}
                        ${task.status === 'In Progress' ? 'status-in-progress' : ''}
                        ${task.status === 'Resolved' ? 'status-resolved' : ''}
                        !text-[10px] !px-2 !py-0.5
                      `}>
                        {task.status}
                      </span>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </aside>
      </div>
    </div>
  );
}
