import { motion } from 'framer-motion';
import { MapPin, Users, Clock, ArrowRight } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { CATEGORY_ICONS, URGENCY_COLORS } from '../../utils/seedData';
import { formatDistanceToNow } from 'date-fns';

export default function NeedCard({ need, showClaimButton = true, onClaim, matchPercentage }) {
  const navigate = useNavigate();

  const urgencyColor = URGENCY_COLORS[need.urgencyLevel] || '#5F6368';
  const categoryIcon = CATEGORY_ICONS[need.category] || '📋';
  const assigned = (need.volunteersAssigned || []).length;
  const needed = need.volunteersNeeded || 1;
  const progressPct = Math.min(100, Math.round((assigned / needed) * 100));

  let createdAt = need.createdAt;
  if (createdAt?.toDate) createdAt = createdAt.toDate();
  else if (createdAt?.seconds) createdAt = new Date(createdAt.seconds * 1000);
  else if (typeof createdAt === 'string') createdAt = new Date(createdAt);
  else if (!(createdAt instanceof Date)) createdAt = new Date();

  const timeAgo = formatDistanceToNow(createdAt, { addSuffix: true });

  return (
    <motion.div
      whileHover={{ y: -4, boxShadow: '0 8px 25px rgba(0,0,0,0.12)' }}
      transition={{ duration: 0.2 }}
      className="card-base cursor-pointer group"
      onClick={() => navigate(`/needs/${need.id}`)}
    >
      {/* Urgency stripe */}
      <div
        className="absolute left-0 top-0 bottom-0 w-1 rounded-l-card"
        style={{ backgroundColor: urgencyColor }}
      />

      <div className="p-4 pl-5">
        {/* Top row: category + match badge */}
        <div className="flex items-start justify-between mb-2">
          <div className="flex items-center gap-2">
            <span className="text-lg">{categoryIcon}</span>
            <span className="text-xs font-medium text-text-muted bg-gray-100 px-2 py-0.5 rounded-full">
              {need.category}
            </span>
          </div>
          <div className="flex items-center gap-2">
            {matchPercentage !== undefined && (
              <span className="text-xs font-bold text-white bg-primary px-2.5 py-1 rounded-full">
                {matchPercentage}% match
              </span>
            )}
            {/* Urgency score badge */}
            <div
              className="w-9 h-9 rounded-full flex items-center justify-center text-white text-xs font-bold"
              style={{ backgroundColor: urgencyColor }}
            >
              {need.urgencyScore || 0}
            </div>
          </div>
        </div>

        {/* Title */}
        <h3 className="font-heading font-semibold text-text-primary text-base mb-1.5 line-clamp-2 group-hover:text-primary transition-colors">
          {need.title}
        </h3>

        {/* Location */}
        <div className="flex items-center gap-1.5 text-text-muted text-xs mb-3">
          <MapPin className="w-3.5 h-3.5" />
          <span className="truncate">{need.location?.address || 'Location TBD'}</span>
        </div>

        {/* Volunteer progress bar */}
        <div className="mb-3">
          <div className="flex items-center justify-between text-xs mb-1">
            <span className="text-text-muted flex items-center gap-1">
              <Users className="w-3.5 h-3.5" />
              {assigned}/{needed} volunteers
            </span>
            <span className="text-text-muted flex items-center gap-1">
              <Clock className="w-3.5 h-3.5" />
              {timeAgo}
            </span>
          </div>
          <div className="w-full h-1.5 bg-gray-100 rounded-full overflow-hidden">
            <div
              className="h-full rounded-full transition-all duration-500 bg-primary"
              style={{ width: `${progressPct}%` }}
            />
          </div>
        </div>

        {/* Status + Claim button */}
        <div className="flex items-center justify-between">
          <span className={`
            ${need.status === 'Open' ? 'status-open' : ''}
            ${need.status === 'In Progress' ? 'status-in-progress' : ''}
            ${need.status === 'Resolved' ? 'status-resolved' : ''}
          `}>
            {need.status}
          </span>

          {showClaimButton && need.status !== 'Resolved' && (
            <button
              onClick={(e) => {
                e.stopPropagation();
                onClaim?.(need.id);
              }}
              className="btn-primary !py-1.5 !px-4 !text-xs flex items-center gap-1"
            >
              Claim Task
              <ArrowRight className="w-3.5 h-3.5" />
            </button>
          )}
        </div>
      </div>
    </motion.div>
  );
}
