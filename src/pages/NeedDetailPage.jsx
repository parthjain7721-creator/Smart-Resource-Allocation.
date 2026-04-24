import { useMemo, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { useNeeds } from '../contexts/NeedsContext';
import { useAuth } from '../contexts/AuthContext';
import { useToast } from '../contexts/ToastContext';
import { URGENCY_COLORS, CATEGORY_ICONS, DEMO_VOLUNTEER } from '../utils/seedData';
import { formatDistanceToNow } from 'date-fns';
import {
  MapPin, Users, Clock, ArrowLeft, Share2, Calendar, Globe, Send,
  Sparkles, CheckCircle, AlertTriangle, ArrowRight, MessageCircle
} from 'lucide-react';

export default function NeedDetailPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { needs, claimNeed, loading } = useNeeds();
  const { userProfile } = useAuth();
  const toast = useToast();
  const profile = userProfile || DEMO_VOLUNTEER;

  const [commentText, setCommentText] = useState('');
  const [comments, setComments] = useState([
    { id: 1, authorName: 'Riya Patel', text: 'I can bring 50 packets from our warehouse. Arriving by 2 PM.', createdAt: new Date(Date.now() - 3600000) },
    { id: 2, authorName: 'Amit Kumar', text: 'Need more details on the exact drop-off point. Can someone share?', createdAt: new Date(Date.now() - 7200000) },
  ]);
  const [showTranslation, setShowTranslation] = useState(false);

  const need = useMemo(() => needs.find(n => n.id === id), [needs, id]);

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-[60vh]">
        <div className="w-10 h-10 border-4 border-primary border-t-transparent rounded-full animate-spin" />
      </div>
    );
  }

  if (!need) {
    return (
      <div className="flex items-center justify-center min-h-[60vh]">
        <div className="text-center">
          <div className="w-16 h-16 rounded-full bg-gray-100 flex items-center justify-center mx-auto mb-4">
            <AlertTriangle className="w-8 h-8 text-text-muted" />
          </div>
          <h2 className="font-heading font-bold text-xl text-text-primary mb-2">Need not found</h2>
          <button onClick={() => navigate(-1)} className="btn-primary mt-4">Go Back</button>
        </div>
      </div>
    );
  }

  const urgencyColor = URGENCY_COLORS[need.urgencyLevel];
  const assigned = (need.volunteersAssigned || []).length;
  const needed = need.volunteersNeeded || 1;
  const progressPct = Math.round((assigned / needed) * 100);

  let createdAt = need.createdAt;
  if (createdAt?.toDate) createdAt = createdAt.toDate();
  else if (!(createdAt instanceof Date)) createdAt = new Date();

  const handleClaim = async () => {
    try {
      await claimNeed(need.id, profile.uid);
      toast.success('Task claimed successfully! 🎉');
    } catch (err) {
      toast.error('Failed to claim task');
    }
  };

  const handleShare = (platform) => {
    const text = `Help needed: ${need.title} - ${need.location?.address}`;
    const url = window.location.href;
    if (platform === 'whatsapp') {
      window.open(`https://wa.me/?text=${encodeURIComponent(text + ' ' + url)}`, '_blank');
    } else if (platform === 'twitter') {
      window.open(`https://twitter.com/intent/tweet?text=${encodeURIComponent(text)}&url=${encodeURIComponent(url)}`, '_blank');
    }
    toast.info(`Shared to ${platform}`);
  };

  const handleAddComment = () => {
    if (!commentText.trim()) return;
    setComments(prev => [{
      id: Date.now(),
      authorName: profile.displayName || 'You',
      text: commentText,
      createdAt: new Date(),
    }, ...prev]);
    setCommentText('');
    toast.success('Comment added');
  };

  const handleAddToCalendar = () => {
    toast.info('Google Calendar integration requires API key setup');
  };

  // Urgency gauge SVG
  const gaugeAngle = (need.urgencyScore || 0) / 100 * 180;
  const gaugeRadius = 60;
  const startX = 80 - gaugeRadius;
  const endX = 80 + gaugeRadius * Math.cos((180 - gaugeAngle) * (Math.PI / 180));
  const endY = 80 - gaugeRadius * Math.sin((180 - gaugeAngle) * (Math.PI / 180));

  const statusTimeline = [
    { label: 'Open', done: true, time: createdAt },
    { label: 'In Progress', done: need.status === 'In Progress' || need.status === 'Resolved', time: need.status !== 'Open' ? new Date() : null },
    { label: 'Resolved', done: need.status === 'Resolved', time: need.resolvedAt || null },
  ];

  return (
    <div className="max-w-4xl mx-auto space-y-6">
      {/* Back button */}
      <button
        onClick={() => navigate(-1)}
        className="flex items-center gap-2 text-text-muted hover:text-text-primary transition-colors text-sm"
      >
        <ArrowLeft className="w-4 h-4" />
        Back
      </button>

      <div className="grid lg:grid-cols-3 gap-6">
        {/* Main content */}
        <div className="lg:col-span-2 space-y-5">
          {/* Header card */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="card-base p-6"
          >
            <div className="absolute left-0 top-0 bottom-0 w-1.5 rounded-l-card" style={{ backgroundColor: urgencyColor }} />
            
            <div className="flex items-start justify-between gap-4 mb-4">
              <div>
                <div className="flex items-center gap-2 mb-2">
                  <span className="text-2xl">{CATEGORY_ICONS[need.category]}</span>
                  <span className="text-xs font-medium text-text-muted bg-gray-100 px-2 py-0.5 rounded-full">{need.category}</span>
                  <span
                    className="text-xs font-bold px-2.5 py-0.5 rounded-full text-white"
                    style={{ backgroundColor: urgencyColor }}
                  >
                    {need.urgencyLevel}
                  </span>
                </div>
                <h1 className="font-heading text-2xl font-bold text-text-primary">{need.title}</h1>
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-4 text-sm text-text-muted mb-4">
              <span className="flex items-center gap-1"><MapPin className="w-4 h-4" /> {need.location?.address}</span>
              <span className="flex items-center gap-1"><Clock className="w-4 h-4" /> {formatDistanceToNow(createdAt, { addSuffix: true })}</span>
              <span className="flex items-center gap-1"><Users className="w-4 h-4" /> {assigned}/{needed} volunteers</span>
            </div>

            {/* Description */}
            <div className="mb-4">
              <h3 className="font-heading font-semibold text-sm text-text-primary mb-2">Description</h3>
              <p className="text-text-muted text-sm leading-relaxed">{need.description}</p>
            </div>

            {/* Translation toggle */}
            <button
              onClick={() => {
                setShowTranslation(!showTranslation);
                toast.info('Translation API requires key — showing original text');
              }}
              className="flex items-center gap-1.5 text-xs text-primary font-medium hover:underline"
            >
              <Globe className="w-3.5 h-3.5" />
              {showTranslation ? 'Show Original' : 'Translate'}
            </button>

            {/* Volunteer progress */}
            <div className="mt-5">
              <div className="flex items-center justify-between text-sm mb-2">
                <span className="text-text-muted">Volunteer Slots</span>
                <span className="font-medium text-text-primary">{assigned}/{needed}</span>
              </div>
              <div className="w-full h-2.5 bg-gray-100 rounded-full overflow-hidden">
                <motion.div
                  initial={{ width: 0 }}
                  animate={{ width: `${progressPct}%` }}
                  transition={{ duration: 0.8, delay: 0.3 }}
                  className="h-full bg-primary rounded-full"
                />
              </div>
            </div>
          </motion.div>

          {/* AI Summary */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.1 }}
            className="bg-blue-50 border border-blue-100 rounded-card p-5"
          >
            <div className="flex items-center gap-2 mb-3">
              <Sparkles className="w-5 h-5 text-primary" />
              <h3 className="font-heading font-bold text-sm text-primary">AI-Generated Summary</h3>
            </div>
            <p className="text-sm text-text-primary leading-relaxed">
              {need.aiSummary || `Urgent ${need.category.toLowerCase()} assistance needed at ${need.location?.address}. ${need.volunteersNeeded} volunteers required for immediate deployment. Priority level: ${need.urgencyLevel}.`}
            </p>
            {need.suggestedTags?.length > 0 && (
              <div className="flex flex-wrap gap-1.5 mt-3">
                {need.suggestedTags.map(tag => (
                  <span key={tag} className="px-2 py-0.5 bg-primary/10 text-primary text-xs rounded-full font-medium">{tag}</span>
                ))}
              </div>
            )}
          </motion.div>

          {/* Status Timeline */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.2 }}
            className="card-base p-5"
          >
            <h3 className="font-heading font-bold text-sm text-text-primary mb-4">Status Timeline</h3>
            <div className="flex items-center gap-0">
              {statusTimeline.map((status, i) => (
                <div key={status.label} className="flex-1 flex items-center">
                  <div className="flex flex-col items-center">
                    <div className={`w-8 h-8 rounded-full flex items-center justify-center border-2 ${
                      status.done ? 'bg-primary border-primary text-white' : 'bg-white border-gray-300 text-text-muted'
                    }`}>
                      {status.done ? (
                        <CheckCircle className="w-4 h-4" />
                      ) : (
                        <span className="text-xs">{i + 1}</span>
                      )}
                    </div>
                    <span className={`text-xs mt-1.5 font-medium ${status.done ? 'text-primary' : 'text-text-muted'}`}>
                      {status.label}
                    </span>
                  </div>
                  {i < statusTimeline.length - 1 && (
                    <div className={`flex-1 h-0.5 mx-2 ${
                      status.done ? 'bg-primary' : 'bg-gray-200'
                    }`} />
                  )}
                </div>
              ))}
            </div>
          </motion.div>

          {/* Comments */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.3 }}
            className="card-base p-5"
          >
            <h3 className="font-heading font-bold text-sm text-text-primary mb-4 flex items-center gap-2">
              <MessageCircle className="w-4 h-4" />
              Comments ({comments.length})
            </h3>

            {/* Comment input */}
            <div className="flex gap-2 mb-4">
              <input
                type="text"
                value={commentText}
                onChange={e => setCommentText(e.target.value)}
                onKeyDown={e => e.key === 'Enter' && handleAddComment()}
                className="input-base flex-1"
                placeholder="Add a comment..."
              />
              <button onClick={handleAddComment} className="btn-primary !px-3">
                <Send className="w-4 h-4" />
              </button>
            </div>

            {/* Comment list */}
            <div className="space-y-3">
              {comments.map(comment => (
                <div key={comment.id} className="p-3 bg-bg-gray rounded-lg">
                  <div className="flex items-center justify-between mb-1">
                    <span className="text-sm font-medium text-text-primary">{comment.authorName}</span>
                    <span className="text-xs text-text-muted">
                      {formatDistanceToNow(comment.createdAt, { addSuffix: true })}
                    </span>
                  </div>
                  <p className="text-sm text-text-muted">{comment.text}</p>
                </div>
              ))}
            </div>
          </motion.div>
        </div>

        {/* Right sidebar */}
        <div className="space-y-5">
          {/* Urgency Gauge */}
          <motion.div
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ delay: 0.2 }}
            className="card-base p-5 text-center"
          >
            <h3 className="font-heading font-bold text-sm text-text-primary mb-3">Urgency Score</h3>
            <svg viewBox="0 0 160 100" className="w-full max-w-[200px] mx-auto">
              {/* Background arc */}
              <path
                d="M 20 80 A 60 60 0 0 1 140 80"
                fill="none"
                stroke="#e5e7eb"
                strokeWidth="10"
                strokeLinecap="round"
              />
              {/* Value arc */}
              <motion.path
                d="M 20 80 A 60 60 0 0 1 140 80"
                fill="none"
                stroke={urgencyColor}
                strokeWidth="10"
                strokeLinecap="round"
                initial={{ pathLength: 0 }}
                animate={{ pathLength: (need.urgencyScore || 0) / 100 }}
                transition={{ duration: 1.2, delay: 0.5, ease: 'easeOut' }}
              />
              <text x="80" y="75" textAnchor="middle" className="text-3xl font-bold" fill={urgencyColor} style={{ fontSize: '28px', fontFamily: 'Plus Jakarta Sans' }}>
                {need.urgencyScore || 0}
              </text>
              <text x="80" y="92" textAnchor="middle" className="text-xs" fill="#5F6368" style={{ fontSize: '10px' }}>
                out of 100
              </text>
            </svg>
          </motion.div>

          {/* Actions */}
          <div className="card-base p-5 space-y-3">
            {need.status !== 'Resolved' && (
              <button
                onClick={handleClaim}
                className="btn-primary w-full flex items-center justify-center gap-2"
              >
                Claim This Task
                <ArrowRight className="w-4 h-4" />
              </button>
            )}

            <button
              onClick={handleAddToCalendar}
              className="btn-secondary w-full flex items-center justify-center gap-2"
            >
              <Calendar className="w-4 h-4" />
              Add to Calendar
            </button>

            <div className="flex gap-2">
              <button
                onClick={() => handleShare('whatsapp')}
                className="flex-1 py-2 rounded-lg bg-green-500 text-white text-xs font-medium hover:bg-green-600 transition-colors"
              >
                WhatsApp
              </button>
              <button
                onClick={() => handleShare('twitter')}
                className="flex-1 py-2 rounded-lg bg-gray-800 text-white text-xs font-medium hover:bg-gray-900 transition-colors"
              >
                X / Twitter
              </button>
            </div>
          </div>

          {/* Location Map Snippet */}
          <div className="card-base p-5">
            <h3 className="font-heading font-bold text-sm text-text-primary mb-3 flex items-center gap-2">
              <MapPin className="w-4 h-4" />
              Location
            </h3>
            <div className="w-full h-36 bg-gradient-to-br from-blue-50 to-green-50 rounded-lg flex items-center justify-center">
              <div className="text-center">
                <MapPin className="w-6 h-6 text-primary mx-auto mb-1" />
                <p className="text-xs text-text-muted">{need.location?.address}</p>
                <p className="text-[10px] text-text-muted mt-1">
                  {need.location?.lat?.toFixed(4)}, {need.location?.lng?.toFixed(4)}
                </p>
              </div>
            </div>
          </div>

          {/* Assigned Volunteers */}
          <div className="card-base p-5">
            <h3 className="font-heading font-bold text-sm text-text-primary mb-3 flex items-center gap-2">
              <Users className="w-4 h-4" />
              Assigned Volunteers
            </h3>
            {assigned === 0 ? (
              <p className="text-xs text-text-muted">No volunteers assigned yet. Be the first!</p>
            ) : (
              <div className="space-y-2">
                {(need.volunteersAssigned || []).map((uid, i) => (
                  <div key={uid} className="flex items-center gap-2">
                    <div className="w-7 h-7 rounded-full bg-primary/10 flex items-center justify-center text-xs font-bold text-primary">
                      V{i + 1}
                    </div>
                    <span className="text-sm text-text-muted">Volunteer {i + 1}</span>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
