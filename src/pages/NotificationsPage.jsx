import { useState, useMemo } from 'react';
import { motion } from 'framer-motion';
import { useNavigate } from 'react-router-dom';
import { Bell, Check, CheckCheck, Zap, UserPlus, MessageCircle, ArrowRight } from 'lucide-react';
import { formatDistanceToNow } from 'date-fns';

// Demo notifications
const DEMO_NOTIFICATIONS = [
  {
    id: '1',
    type: 'new_match',
    message: 'New critical need matches your skills: Emergency Food Packets for Flood Victims',
    needId: 'demo-0',
    read: false,
    createdAt: new Date(Date.now() - 300000),
  },
  {
    id: '2',
    type: 'task_claimed',
    message: 'A volunteer has claimed your need: Medical Camp Setup Assistance',
    needId: 'demo-1',
    read: false,
    createdAt: new Date(Date.now() - 1800000),
  },
  {
    id: '3',
    type: 'comment',
    message: 'New comment on Blanket & Clothing Distribution: "I can help tomorrow morning"',
    needId: 'demo-2',
    read: false,
    createdAt: new Date(Date.now() - 3600000),
  },
  {
    id: '4',
    type: 'task_resolved',
    message: 'Transport for Senior Citizens to Shelter has been marked as resolved! 🎉',
    needId: 'demo-3',
    read: true,
    createdAt: new Date(Date.now() - 7200000),
  },
  {
    id: '5',
    type: 'new_match',
    message: 'New high-priority need near you: School Cleanup After Flooding',
    needId: 'demo-4',
    read: true,
    createdAt: new Date(Date.now() - 14400000),
  },
  {
    id: '6',
    type: 'task_claimed',
    message: '2 new volunteers joined Mental Health Support Sessions',
    needId: 'demo-5',
    read: true,
    createdAt: new Date(Date.now() - 28800000),
  },
];

const TYPE_ICONS = {
  new_match: { icon: Zap, color: 'bg-blue-100 text-primary' },
  task_claimed: { icon: UserPlus, color: 'bg-green-100 text-secondary' },
  task_resolved: { icon: Check, color: 'bg-amber-100 text-amber-700' },
  comment: { icon: MessageCircle, color: 'bg-purple-100 text-purple-700' },
};

export default function NotificationsPage() {
  const navigate = useNavigate();
  const [notifications, setNotifications] = useState(DEMO_NOTIFICATIONS);

  const unreadCount = notifications.filter(n => !n.read).length;

  const markAllRead = () => {
    setNotifications(prev => prev.map(n => ({ ...n, read: true })));
  };

  const markAsRead = (id) => {
    setNotifications(prev => prev.map(n => n.id === id ? { ...n, read: true } : n));
  };

  return (
    <div className="max-w-2xl mx-auto space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="font-heading text-2xl font-bold text-text-primary flex items-center gap-2">
            <Bell className="w-6 h-6" />
            Notifications
          </h1>
          <p className="text-text-muted text-sm mt-1">
            {unreadCount > 0 ? `${unreadCount} unread notification${unreadCount > 1 ? 's' : ''}` : 'All caught up!'}
          </p>
        </div>
        {unreadCount > 0 && (
          <button
            onClick={markAllRead}
            className="btn-secondary !text-xs flex items-center gap-1.5"
          >
            <CheckCheck className="w-4 h-4" />
            Mark all read
          </button>
        )}
      </div>

      {/* Notification List */}
      <div className="card-base overflow-hidden divide-y divide-border/50">
        {notifications.map((notif, i) => {
          const typeConfig = TYPE_ICONS[notif.type] || TYPE_ICONS.new_match;
          const IconComponent = typeConfig.icon;

          return (
            <motion.div
              key={notif.id}
              initial={{ opacity: 0, x: -20 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: i * 0.05 }}
              className={`flex items-start gap-4 p-4 cursor-pointer transition-colors hover:bg-bg-gray/50 ${
                !notif.read ? 'bg-blue-50/30' : ''
              }`}
              onClick={() => {
                markAsRead(notif.id);
                navigate(`/needs/${notif.needId}`);
              }}
            >
              {/* Icon */}
              <div className={`w-10 h-10 rounded-xl flex items-center justify-center flex-shrink-0 ${typeConfig.color}`}>
                <IconComponent className="w-5 h-5" />
              </div>

              {/* Content */}
              <div className="flex-1 min-w-0">
                <p className={`text-sm leading-relaxed ${
                  !notif.read ? 'text-text-primary font-medium' : 'text-text-muted'
                }`}>
                  {notif.message}
                </p>
                <span className="text-xs text-text-muted mt-1 block">
                  {formatDistanceToNow(notif.createdAt, { addSuffix: true })}
                </span>
              </div>

              {/* Indicators */}
              <div className="flex items-center gap-2 flex-shrink-0">
                {!notif.read && (
                  <div className="w-2.5 h-2.5 rounded-full bg-primary" />
                )}
                <ArrowRight className="w-4 h-4 text-text-muted" />
              </div>
            </motion.div>
          );
        })}
      </div>
    </div>
  );
}
