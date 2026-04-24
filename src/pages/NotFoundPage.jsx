import { motion } from 'framer-motion';
import { useNavigate } from 'react-router-dom';
import { Home, Heart } from 'lucide-react';

export default function NotFoundPage() {
  const navigate = useNavigate();

  return (
    <div className="min-h-screen bg-bg-gray flex items-center justify-center p-4">
      <motion.div
        initial={{ opacity: 0, scale: 0.9 }}
        animate={{ opacity: 1, scale: 1 }}
        className="text-center max-w-md"
      >
        {/* Illustration */}
        <motion.div
          animate={{ y: [-10, 10, -10] }}
          transition={{ duration: 3, repeat: Infinity, ease: 'easeInOut' }}
          className="mb-8"
        >
          <div className="relative mx-auto w-48 h-48">
            {/* Background circle */}
            <div className="absolute inset-0 rounded-full bg-primary/5" />

            {/* 404 text */}
            <div className="absolute inset-0 flex items-center justify-center">
              <span className="font-heading text-7xl font-extrabold text-gradient">404</span>
            </div>

            {/* Floating shapes */}
            <motion.div
              animate={{ rotate: 360 }}
              transition={{ duration: 8, repeat: Infinity, ease: 'linear' }}
              className="absolute -top-2 -right-2 w-8 h-8 rounded-lg bg-primary/20"
            />
            <motion.div
              animate={{ rotate: -360 }}
              transition={{ duration: 10, repeat: Infinity, ease: 'linear' }}
              className="absolute -bottom-4 -left-4 w-12 h-12 rounded-full bg-secondary/20"
            />
            <motion.div
              animate={{ scale: [1, 1.2, 1] }}
              transition={{ duration: 2, repeat: Infinity }}
              className="absolute top-4 -left-6 w-6 h-6 rounded-full bg-accent/30"
            />
          </div>
        </motion.div>

        <h1 className="font-heading text-3xl font-bold text-text-primary mb-3">
          Page Not Found
        </h1>
        <p className="text-text-muted text-base mb-8 leading-relaxed">
          It seems this page has gone missing — kind of like the community needs we're here to solve.
          Let's get you back on track!
        </p>

        <div className="flex flex-col sm:flex-row items-center justify-center gap-3">
          <motion.button
            whileHover={{ scale: 1.03 }}
            whileTap={{ scale: 0.97 }}
            onClick={() => navigate('/')}
            className="btn-primary flex items-center gap-2"
          >
            <Home className="w-4 h-4" />
            Go Home
          </motion.button>
          <motion.button
            whileHover={{ scale: 1.03 }}
            whileTap={{ scale: 0.97 }}
            onClick={() => navigate(-1)}
            className="btn-secondary"
          >
            Go Back
          </motion.button>
        </div>

        {/* Footer note */}
        <div className="mt-12 flex items-center justify-center gap-2 text-text-muted text-sm">
          <Heart className="w-4 h-4 text-danger" />
          <span>CommunityPulse</span>
        </div>
      </motion.div>
    </div>
  );
}
