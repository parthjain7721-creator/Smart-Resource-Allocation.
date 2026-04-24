import { useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { useAuth } from '../contexts/AuthContext';
import { useNeeds } from '../contexts/NeedsContext';
import { useToast } from '../contexts/ToastContext';
import { SKILL_OPTIONS, DEMO_VOLUNTEER } from '../utils/seedData';
import {
  User, Mail, MapPin, Award, Calendar, Edit3, Save, Camera,
  Clock, CheckCircle, ArrowLeft
} from 'lucide-react';

const AVAILABILITY_DAYS = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];
const TIME_SLOTS = ['AM', 'PM', 'Eve'];

export default function ProfilePage() {
  const { uid } = useParams();
  const navigate = useNavigate();
  const { userProfile } = useAuth();
  const { needs } = useNeeds();
  const toast = useToast();

  const profile = userProfile || DEMO_VOLUNTEER;
  const [editing, setEditing] = useState(false);
  const [formData, setFormData] = useState({ ...profile });

  const completedTasks = needs.filter(n =>
    n.status === 'Resolved' && (n.volunteersAssigned || []).includes(profile.uid)
  );
  const activeTasks = needs.filter(n =>
    n.status !== 'Resolved' && (n.volunteersAssigned || []).includes(profile.uid)
  );

  const handleSave = () => {
    setEditing(false);
    toast.success('Profile updated!');
  };

  const getBadge = (count) => {
    if (count >= 20) return { label: 'Hero', color: 'bg-amber-500', icon: '🏆' };
    if (count >= 10) return { label: 'Champion', color: 'bg-primary', icon: '⭐' };
    if (count >= 5) return { label: 'Helper', color: 'bg-secondary', icon: '🤝' };
    return { label: 'Newcomer', color: 'bg-gray-400', icon: '🌱' };
  };

  const badge = getBadge(profile.tasksCompleted || 0);

  return (
    <div className="max-w-3xl mx-auto space-y-6">
      <button
        onClick={() => navigate(-1)}
        className="flex items-center gap-2 text-text-muted hover:text-text-primary transition-colors text-sm"
      >
        <ArrowLeft className="w-4 h-4" />
        Back
      </button>

      {/* Profile Header */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="card-base overflow-hidden"
      >
        {/* Banner */}
        <div className="h-28 hero-gradient relative">
          <div className="absolute inset-0 bg-black/10" />
        </div>

        {/* Avatar + Info */}
        <div className="px-6 pb-6">
          <div className="flex flex-col sm:flex-row sm:items-end gap-4 -mt-10">
            <div className="relative">
              <div className="w-24 h-24 rounded-2xl bg-white shadow-lg flex items-center justify-center text-3xl font-bold text-primary border-4 border-white overflow-hidden">
                {profile.photoURL ? (
                  <img src={profile.photoURL} alt="avatar" className="w-full h-full object-cover" />
                ) : (
                  profile.displayName?.[0]?.toUpperCase() || 'U'
                )}
              </div>
              <button className="absolute -bottom-1 -right-1 w-7 h-7 rounded-lg bg-primary text-white flex items-center justify-center shadow-md">
                <Camera className="w-3.5 h-3.5" />
              </button>
            </div>

            <div className="flex-1">
              <div className="flex items-center gap-2 mb-1">
                <h1 className="font-heading text-xl font-bold text-text-primary">{profile.displayName}</h1>
                <span className={`px-2 py-0.5 rounded-full text-xs font-medium text-white ${badge.color}`}>
                  {badge.icon} {badge.label}
                </span>
              </div>
              <div className="flex items-center gap-3 text-sm text-text-muted">
                <span className="flex items-center gap-1"><Mail className="w-3.5 h-3.5" /> {profile.email}</span>
                {profile.location?.address && (
                  <span className="flex items-center gap-1"><MapPin className="w-3.5 h-3.5" /> {profile.location.address}</span>
                )}
              </div>
            </div>

            <button
              onClick={() => editing ? handleSave() : setEditing(true)}
              className={editing ? 'btn-primary flex items-center gap-2' : 'btn-secondary flex items-center gap-2'}
            >
              {editing ? <Save className="w-4 h-4" /> : <Edit3 className="w-4 h-4" />}
              {editing ? 'Save' : 'Edit'}
            </button>
          </div>
        </div>
      </motion.div>

      {/* Stats */}
      <div className="grid grid-cols-3 gap-4">
        {[
          { label: 'Completed', value: profile.tasksCompleted || completedTasks.length, icon: CheckCircle, color: 'text-secondary' },
          { label: 'Active', value: activeTasks.length, icon: Clock, color: 'text-primary' },
          { label: 'Skills', value: (profile.skills || []).length, icon: Award, color: 'text-accent' },
        ].map((stat, i) => (
          <motion.div
            key={i}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: i * 0.1 }}
            className="card-base p-4 text-center"
          >
            <stat.icon className={`w-5 h-5 mx-auto mb-2 ${stat.color}`} />
            <div className={`font-heading font-bold text-2xl ${stat.color}`}>{stat.value}</div>
            <div className="text-xs text-text-muted">{stat.label}</div>
          </motion.div>
        ))}
      </div>

      {/* Skills */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.2 }}
        className="card-base p-5"
      >
        <h3 className="font-heading font-bold text-sm text-text-primary mb-3 flex items-center gap-2">
          <Award className="w-4 h-4 text-primary" />
          Skills
        </h3>
        <div className="flex flex-wrap gap-2">
          {(profile.skills || ['Food', 'Medical', 'Transport', 'General Labor']).map(skill => (
            <span
              key={skill}
              className="px-3 py-1.5 rounded-full text-sm font-medium bg-primary/10 text-primary"
            >
              {skill}
            </span>
          ))}
        </div>
      </motion.div>

      {/* Availability */}
      {profile.role !== 'coordinator' && (
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.3 }}
          className="card-base p-5"
        >
          <h3 className="font-heading font-bold text-sm text-text-primary mb-3 flex items-center gap-2">
            <Calendar className="w-4 h-4 text-primary" />
            Availability
          </h3>
          <div className="overflow-x-auto">
            <table className="w-full text-xs">
              <thead>
                <tr>
                  <th className="p-2 text-left text-text-muted font-medium w-12"></th>
                  {TIME_SLOTS.map(slot => (
                    <th key={slot} className="p-2 text-center text-text-muted font-medium">{slot}</th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {AVAILABILITY_DAYS.map(day => (
                  <tr key={day}>
                    <td className="p-2 font-medium text-text-primary">{day}</td>
                    {['Morning', 'Afternoon', 'Evening'].map(slot => {
                      const key = `${day === 'Mon' ? 'Monday' : day === 'Tue' ? 'Tuesday' : day === 'Wed' ? 'Wednesday' : day === 'Thu' ? 'Thursday' : day === 'Fri' ? 'Friday' : day === 'Sat' ? 'Saturday' : 'Sunday'}-${slot}`;
                      const isAvailable = (profile.availability || []).includes(key);
                      return (
                        <td key={key} className="p-2 text-center">
                          <div className={`w-8 h-8 rounded-lg mx-auto flex items-center justify-center ${
                            isAvailable ? 'bg-primary/10 text-primary' : 'bg-gray-50 text-gray-300'
                          }`}>
                            {isAvailable ? '✓' : '—'}
                          </div>
                        </td>
                      );
                    })}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </motion.div>
      )}

      {/* Activity Timeline */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.4 }}
        className="card-base p-5"
      >
        <h3 className="font-heading font-bold text-sm text-text-primary mb-4">Activity Timeline</h3>
        <div className="space-y-4">
          {[...activeTasks, ...completedTasks].slice(0, 5).map((task, i) => (
            <div key={task.id} className="flex items-start gap-3">
              <div className={`w-2 h-2 rounded-full mt-2 ${
                task.status === 'Resolved' ? 'bg-secondary' : 'bg-primary'
              }`} />
              <div className="flex-1">
                <p className="text-sm font-medium text-text-primary">{task.title}</p>
                <div className="flex items-center gap-2 mt-0.5">
                  <span className={`text-xs ${task.status === 'Resolved' ? 'text-secondary' : 'text-primary'}`}>
                    {task.status}
                  </span>
                  <span className="text-xs text-text-muted">• {task.category}</span>
                </div>
              </div>
            </div>
          ))}
          {activeTasks.length + completedTasks.length === 0 && (
            <p className="text-sm text-text-muted text-center py-4">No activity yet. Start by claiming tasks!</p>
          )}
        </div>
      </motion.div>
    </div>
  );
}
