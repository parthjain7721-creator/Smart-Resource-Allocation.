import { motion } from 'framer-motion';
import { Heart, MapPin, Users, Zap, ArrowRight, Shield, Clock, TrendingUp } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';
import { useNeeds } from '../contexts/NeedsContext';
import { useToast } from '../contexts/ToastContext';
import NeedCard from '../components/needs/NeedCard';
import StatCounter from '../components/common/StatCounter';

const features = [
  {
    icon: MapPin,
    title: 'Real-Time Need Mapping',
    description: 'See urgent community needs on an interactive map with color-coded urgency markers and heatmaps.',
    color: 'bg-blue-100 text-primary',
  },
  {
    icon: Zap,
    title: 'Smart Volunteer Matching',
    description: 'Our AI matches volunteers to the most relevant tasks based on skills, proximity, and availability.',
    color: 'bg-green-100 text-secondary',
  },
  {
    icon: Shield,
    title: 'Coordinated Response',
    description: 'Coordinators post needs, track progress in real time, and generate analytics reports.',
    color: 'bg-amber-100 text-amber-700',
  },
];

const containerVariants = {
  hidden: { opacity: 0 },
  visible: {
    opacity: 1,
    transition: { staggerChildren: 0.1 },
  },
};

const itemVariants = {
  hidden: { opacity: 0, y: 20 },
  visible: { opacity: 1, y: 0 },
};

export default function LandingPage() {
  const navigate = useNavigate();
  const { signInWithGoogle, currentUser, userProfile, isNewUser } = useAuth();
  const { needs } = useNeeds();
  const toast = useToast();

  const handleGetStarted = async (preferredRole) => {
    if (currentUser) {
      if (isNewUser || !userProfile) {
        navigate('/onboarding');
      } else {
        navigate(userProfile.role === 'coordinator' ? '/coordinator' : '/volunteer');
      }
      return;
    }

    try {
      await signInWithGoogle();
      toast.success('Signed in successfully!');
      navigate('/onboarding');
    } catch (err) {
      // Demo mode - simulate sign in
      toast.info('Running in demo mode — using sample data');
      navigate('/onboarding');
    }
  };

  const activeNeeds = needs.filter(n => n.status !== 'Resolved');
  const resolvedNeeds = needs.filter(n => n.status === 'Resolved');
  const recentNeeds = needs.slice(0, 5);

  return (
    <div className="min-h-screen bg-bg-gray">
      {/* Navbar */}
      <nav className="fixed top-0 left-0 right-0 z-50 bg-white/80 backdrop-blur-lg border-b border-border/50">
        <div className="max-w-content mx-auto px-4 md:px-6 h-16 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 rounded-xl hero-gradient flex items-center justify-center shadow-md">
              <Heart className="w-5 h-5 text-white" />
            </div>
            <span className="font-heading font-bold text-xl text-text-primary">CommunityPulse</span>
          </div>
          <div className="flex items-center gap-3">
            <button
              onClick={() => handleGetStarted()}
              className="btn-primary flex items-center gap-2"
            >
              Get Started
              <ArrowRight className="w-4 h-4" />
            </button>
          </div>
        </div>
      </nav>

      {/* Hero Section */}
      <section className="relative pt-16 overflow-hidden">
        <div className="hero-gradient text-white">
          {/* Animated background shapes */}
          <div className="absolute inset-0 overflow-hidden">
            <motion.div
              animate={{ rotate: 360, scale: [1, 1.2, 1] }}
              transition={{ duration: 20, repeat: Infinity, ease: 'linear' }}
              className="absolute -top-20 -right-20 w-96 h-96 bg-white/5 rounded-full"
            />
            <motion.div
              animate={{ rotate: -360, scale: [1, 1.3, 1] }}
              transition={{ duration: 25, repeat: Infinity, ease: 'linear' }}
              className="absolute -bottom-32 -left-32 w-[500px] h-[500px] bg-white/5 rounded-full"
            />
            <motion.div
              animate={{ y: [-20, 20, -20] }}
              transition={{ duration: 6, repeat: Infinity, ease: 'easeInOut' }}
              className="absolute top-1/3 right-1/4 w-32 h-32 bg-white/10 rounded-2xl rotate-12"
            />
          </div>

          <div className="relative max-w-content mx-auto px-4 md:px-6 py-20 md:py-32">
            <motion.div
              initial={{ opacity: 0, y: 30 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6 }}
              className="max-w-2xl"
            >
              <motion.div
                initial={{ opacity: 0, x: -20 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: 0.2 }}
                className="inline-flex items-center gap-2 bg-white/15 backdrop-blur-sm px-4 py-1.5 rounded-full text-sm font-medium mb-6"
              >
                <span className="w-2 h-2 bg-green-400 rounded-full animate-pulse" />
                Live • {activeNeeds.length} active needs right now
              </motion.div>

              <h1 className="font-heading text-4xl md:text-6xl font-extrabold leading-tight mb-6">
                Connect Needs.<br />
                Deploy Help.<br />
                <span className="text-white/80">Faster.</span>
              </h1>

              <p className="text-lg md:text-xl text-white/80 mb-8 max-w-lg">
                CommunityPulse centralizes urgent community needs, maps them in real time,
                and uses AI to match volunteers with the tasks that need them most.
              </p>

              <div className="flex flex-col sm:flex-row gap-4">
                <motion.button
                  whileHover={{ scale: 1.03 }}
                  whileTap={{ scale: 0.97 }}
                  onClick={() => handleGetStarted('volunteer')}
                  className="bg-white text-primary font-bold px-8 py-3.5 rounded-xl shadow-lg hover:shadow-xl transition-all text-base flex items-center justify-center gap-2"
                >
                  <Users className="w-5 h-5" />
                  I'm a Volunteer
                </motion.button>
                <motion.button
                  whileHover={{ scale: 1.03 }}
                  whileTap={{ scale: 0.97 }}
                  onClick={() => handleGetStarted('coordinator')}
                  className="bg-white/15 backdrop-blur-sm text-white font-bold px-8 py-3.5 rounded-xl border border-white/30 hover:bg-white/25 transition-all text-base flex items-center justify-center gap-2"
                >
                  <Shield className="w-5 h-5" />
                  I'm a Coordinator
                </motion.button>
              </div>
            </motion.div>
          </div>
        </div>
      </section>

      {/* Stats Bar */}
      <section className="relative -mt-8 z-10 max-w-content mx-auto px-4 md:px-6">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          className="bg-white rounded-2xl shadow-lg p-6 md:p-8 grid grid-cols-3 gap-6 md:gap-12"
        >
          <StatCounter end={activeNeeds.length || 47} label="Active Needs" color="text-danger" />
          <StatCounter end={128} label="Volunteers" color="text-primary" />
          <StatCounter end={resolvedNeeds.length || 312} label="Tasks Resolved" color="text-secondary" />
        </motion.div>
      </section>

      {/* Features */}
      <section className="max-w-content mx-auto px-4 md:px-6 py-20">
        <motion.div
          initial={{ opacity: 0 }}
          whileInView={{ opacity: 1 }}
          viewport={{ once: true }}
          className="text-center mb-12"
        >
          <h2 className="font-heading text-3xl md:text-4xl font-bold text-text-primary mb-4">
            How CommunityPulse Works
          </h2>
          <p className="text-text-muted text-lg max-w-lg mx-auto">
            Three simple steps to connect urgent needs with skilled volunteers in your community.
          </p>
        </motion.div>

        <motion.div
          variants={containerVariants}
          initial="hidden"
          whileInView="visible"
          viewport={{ once: true, amount: 0.1 }}
          className="grid md:grid-cols-3 gap-6"
        >
          {features.map((feature, i) => (
            <motion.div
              key={i}
              variants={itemVariants}
              whileHover={{ y: -6 }}
              className="card-base p-6 md:p-8 text-center group hover:shadow-card-hover transition-all duration-300"
            >
              <div className={`w-14 h-14 rounded-2xl ${feature.color} flex items-center justify-center mx-auto mb-5 group-hover:scale-110 transition-transform`}>
                <feature.icon className="w-7 h-7" />
              </div>
              <h3 className="font-heading font-bold text-lg mb-3 text-text-primary">{feature.title}</h3>
              <p className="text-text-muted text-sm leading-relaxed">{feature.description}</p>
            </motion.div>
          ))}
        </motion.div>
      </section>

      {/* Community Feed */}
      <section className="bg-white border-t border-border">
        <div className="max-w-content mx-auto px-4 md:px-6 py-20">
          <motion.div
            initial={{ opacity: 0 }}
            whileInView={{ opacity: 1 }}
            viewport={{ once: true }}
            className="text-center mb-12"
          >
            <h2 className="font-heading text-3xl md:text-4xl font-bold text-text-primary mb-4">
              Live Community Feed
            </h2>
            <p className="text-text-muted text-lg max-w-lg mx-auto">
              See the most recent community needs — no sign-in required.
            </p>
          </motion.div>

          <motion.div
            variants={containerVariants}
            initial="hidden"
            animate="visible"
            className="grid md:grid-cols-2 lg:grid-cols-3 gap-5"
          >
            {recentNeeds.map((need, i) => (
              <motion.div key={need.id || i} variants={itemVariants}>
                <NeedCard need={need} showClaimButton={false} />
              </motion.div>
            ))}
          </motion.div>

          <div className="text-center mt-10">
            <motion.button
              whileHover={{ scale: 1.03 }}
              whileTap={{ scale: 0.97 }}
              onClick={() => handleGetStarted()}
              className="btn-primary text-base px-10 py-3.5 flex items-center gap-2 mx-auto"
            >
              View All & Get Involved
              <ArrowRight className="w-5 h-5" />
            </motion.button>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="bg-text-primary text-white">
        <div className="max-w-content mx-auto px-4 md:px-6 py-12">
          <div className="flex flex-col md:flex-row items-center justify-between gap-6">
            <div className="flex items-center gap-3">
              <div className="w-9 h-9 rounded-xl hero-gradient flex items-center justify-center">
                <Heart className="w-5 h-5 text-white" />
              </div>
              <span className="font-heading font-bold text-lg">CommunityPulse</span>
            </div>
            <div className="flex items-center gap-6 text-sm text-gray-400">

            </div>
            <div className="text-sm text-gray-400">
              © 2026 CommunityPulse. All rights reserved.
            </div>
          </div>
        </div>
      </footer>
    </div>
  );
}
