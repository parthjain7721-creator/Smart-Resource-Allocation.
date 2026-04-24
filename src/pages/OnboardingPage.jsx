import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';
import { useToast } from '../contexts/ToastContext';
import { SKILL_OPTIONS } from '../utils/seedData';
import { Users, Shield, ArrowRight, ArrowLeft, MapPin, Check, Heart } from 'lucide-react';

const AVAILABILITY_DAYS = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday'];
const TIME_SLOTS = ['Morning', 'Afternoon', 'Evening'];

export default function OnboardingPage() {
  const navigate = useNavigate();
  const { currentUser, saveUserProfile } = useAuth();
  const toast = useToast();

  const [step, setStep] = useState(1);
  const [role, setRole] = useState('');
  const [formData, setFormData] = useState({
    displayName: currentUser?.displayName || 'Demo User',
    photoURL: currentUser?.photoURL || '',
    skills: [],
    availability: [],
    location: { address: '', lat: 25.2138, lng: 75.8648 },
    organizationName: '',
    operatingArea: '',
    contactPhone: '',
  });

  const toggleSkill = (skill) => {
    setFormData(prev => ({
      ...prev,
      skills: prev.skills.includes(skill)
        ? prev.skills.filter(s => s !== skill)
        : [...prev.skills, skill],
    }));
  };

  const toggleAvailability = (slot) => {
    setFormData(prev => ({
      ...prev,
      availability: prev.availability.includes(slot)
        ? prev.availability.filter(s => s !== slot)
        : [...prev.availability, slot],
    }));
  };

  const handleLocationDetect = () => {
    if (navigator.geolocation) {
      navigator.geolocation.getCurrentPosition(
        (pos) => {
          setFormData(prev => ({
            ...prev,
            location: {
              address: 'Current Location',
              lat: pos.coords.latitude,
              lng: pos.coords.longitude,
            },
          }));
          toast.success('Location detected!');
        },
        () => {
          setFormData(prev => ({
            ...prev,
            location: { address: 'Kota, Rajasthan', lat: 25.2138, lng: 75.8648 },
          }));
          toast.info('Using default location: Kota, Rajasthan');
        }
      );
    }
  };

  const handleSubmit = async () => {
    const profileData = {
      displayName: formData.displayName,
      email: currentUser?.email || 'demo@example.com',
      photoURL: formData.photoURL,
      role,
      ...(role === 'volunteer' ? {
        skills: formData.skills,
        availability: formData.availability,
        location: formData.location,
        tasksCompleted: 0,
        tasksInProgress: [],
      } : {
        organizationName: formData.organizationName,
        operatingArea: formData.operatingArea,
        contactPhone: formData.contactPhone,
      }),
    };

    const uid = currentUser?.uid || 'demo-user-' + Date.now();
    try {
      await saveUserProfile(uid, profileData);
    } catch (err) {
      // Silently continue in demo mode
    }
    toast.success('Profile created successfully!');
    navigate(role === 'coordinator' ? '/coordinator' : '/volunteer');
  };

  return (
    <div className="min-h-screen bg-bg-gray flex items-center justify-center p-4">
      <motion.div
        initial={{ opacity: 0, scale: 0.95 }}
        animate={{ opacity: 1, scale: 1 }}
        className="w-full max-w-2xl"
      >
        {/* Header */}
        <div className="text-center mb-8">
          <div className="w-14 h-14 rounded-2xl hero-gradient flex items-center justify-center mx-auto mb-4 shadow-lg">
            <Heart className="w-7 h-7 text-white" />
          </div>
          <h1 className="font-heading text-3xl font-bold text-text-primary mb-2">Welcome to CommunityPulse</h1>
          <p className="text-text-muted">Let's set up your profile in just a few steps.</p>
        </div>

        {/* Progress bar */}
        <div className="flex items-center gap-2 mb-8 max-w-xs mx-auto">
          {[1, 2].map(s => (
            <div key={s} className="flex-1 h-1.5 rounded-full overflow-hidden bg-gray-200">
              <motion.div
                initial={{ width: 0 }}
                animate={{ width: step >= s ? '100%' : '0%' }}
                className="h-full bg-primary rounded-full"
                transition={{ duration: 0.3 }}
              />
            </div>
          ))}
        </div>

        {/* Step content */}
        <div className="card-base p-6 md:p-8">
          <AnimatePresence mode="wait">
            {step === 1 && (
              <motion.div
                key="step1"
                initial={{ opacity: 0, x: 20 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -20 }}
              >
                <h2 className="font-heading text-xl font-bold text-text-primary mb-2">Choose Your Role</h2>
                <p className="text-text-muted text-sm mb-6">How would you like to contribute to the community?</p>

                <div className="grid md:grid-cols-2 gap-4">
                  {/* Volunteer Card */}
                  <motion.button
                    whileHover={{ scale: 1.02 }}
                    whileTap={{ scale: 0.98 }}
                    onClick={() => setRole('volunteer')}
                    className={`p-6 rounded-xl border-2 text-left transition-all ${
                      role === 'volunteer'
                        ? 'border-primary bg-primary/5 shadow-md'
                        : 'border-border hover:border-primary/40 hover:bg-gray-50'
                    }`}
                  >
                    <div className="w-12 h-12 rounded-xl bg-blue-100 flex items-center justify-center mb-4">
                      <Users className="w-6 h-6 text-primary" />
                    </div>
                    <h3 className="font-heading font-bold text-lg mb-1">Volunteer</h3>
                    <p className="text-text-muted text-sm">Find and claim tasks that match your skills, location, and availability.</p>
                    {role === 'volunteer' && (
                      <div className="mt-3 flex items-center gap-1 text-primary text-sm font-medium">
                        <Check className="w-4 h-4" /> Selected
                      </div>
                    )}
                  </motion.button>

                  {/* Coordinator Card */}
                  <motion.button
                    whileHover={{ scale: 1.02 }}
                    whileTap={{ scale: 0.98 }}
                    onClick={() => setRole('coordinator')}
                    className={`p-6 rounded-xl border-2 text-left transition-all ${
                      role === 'coordinator'
                        ? 'border-primary bg-primary/5 shadow-md'
                        : 'border-border hover:border-primary/40 hover:bg-gray-50'
                    }`}
                  >
                    <div className="w-12 h-12 rounded-xl bg-green-100 flex items-center justify-center mb-4">
                      <Shield className="w-6 h-6 text-secondary" />
                    </div>
                    <h3 className="font-heading font-bold text-lg mb-1">Coordinator</h3>
                    <p className="text-text-muted text-sm">Post community needs, manage volunteers, and track resolution progress.</p>
                    {role === 'coordinator' && (
                      <div className="mt-3 flex items-center gap-1 text-primary text-sm font-medium">
                        <Check className="w-4 h-4" /> Selected
                      </div>
                    )}
                  </motion.button>
                </div>

                <div className="mt-6 flex justify-end">
                  <button
                    onClick={() => role && setStep(2)}
                    disabled={!role}
                    className="btn-primary flex items-center gap-2"
                  >
                    Continue
                    <ArrowRight className="w-4 h-4" />
                  </button>
                </div>
              </motion.div>
            )}

            {step === 2 && role === 'volunteer' && (
              <motion.div
                key="step2-vol"
                initial={{ opacity: 0, x: 20 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -20 }}
              >
                <h2 className="font-heading text-xl font-bold text-text-primary mb-2">Volunteer Profile</h2>
                <p className="text-text-muted text-sm mb-6">Tell us about your skills and availability.</p>

                {/* Display Name */}
                <div className="mb-5">
                  <label className="label-base">Display Name</label>
                  <input
                    type="text"
                    value={formData.displayName}
                    onChange={e => setFormData(prev => ({ ...prev, displayName: e.target.value }))}
                    className="input-base"
                    placeholder="Your name"
                  />
                </div>

                {/* Skills */}
                <div className="mb-5">
                  <label className="label-base">Skills (select all that apply)</label>
                  <div className="flex flex-wrap gap-2">
                    {SKILL_OPTIONS.map(skill => (
                      <button
                        key={skill}
                        onClick={() => toggleSkill(skill)}
                        className={`px-3 py-1.5 rounded-full text-sm font-medium transition-all ${
                          formData.skills.includes(skill)
                            ? 'bg-primary text-white shadow-sm'
                            : 'bg-gray-100 text-text-muted hover:bg-gray-200'
                        }`}
                      >
                        {skill}
                      </button>
                    ))}
                  </div>
                </div>

                {/* Availability */}
                <div className="mb-5">
                  <label className="label-base">Availability</label>
                  <div className="overflow-x-auto">
                    <table className="w-full text-xs">
                      <thead>
                        <tr>
                          <th className="p-1 text-left text-text-muted font-medium">Day</th>
                          {TIME_SLOTS.map(slot => (
                            <th key={slot} className="p-1 text-center text-text-muted font-medium">{slot}</th>
                          ))}
                        </tr>
                      </thead>
                      <tbody>
                        {AVAILABILITY_DAYS.map(day => (
                          <tr key={day}>
                            <td className="p-1 font-medium text-text-primary">{day.slice(0, 3)}</td>
                            {TIME_SLOTS.map(slot => {
                              const key = `${day}-${slot}`;
                              const isSelected = formData.availability.includes(key);
                              return (
                                <td key={key} className="p-1 text-center">
                                  <button
                                    onClick={() => toggleAvailability(key)}
                                    className={`w-8 h-8 rounded-lg transition-all ${
                                      isSelected
                                        ? 'bg-primary text-white'
                                        : 'bg-gray-100 hover:bg-gray-200 text-text-muted'
                                    }`}
                                  >
                                    {isSelected ? '✓' : ''}
                                  </button>
                                </td>
                              );
                            })}
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </div>

                {/* Location */}
                <div className="mb-6">
                  <label className="label-base">Location</label>
                  <div className="flex gap-2">
                    <input
                      type="text"
                      value={formData.location.address}
                      onChange={e => setFormData(prev => ({ ...prev, location: { ...prev.location, address: e.target.value } }))}
                      className="input-base flex-1"
                      placeholder="Enter your address"
                    />
                    <button
                      onClick={handleLocationDetect}
                      className="btn-secondary !px-3 flex items-center gap-1.5 whitespace-nowrap"
                    >
                      <MapPin className="w-4 h-4" />
                      <span className="hidden sm:inline">Detect</span>
                    </button>
                  </div>
                </div>

                <div className="flex justify-between">
                  <button onClick={() => setStep(1)} className="btn-secondary flex items-center gap-2">
                    <ArrowLeft className="w-4 h-4" />
                    Back
                  </button>
                  <button onClick={handleSubmit} className="btn-primary flex items-center gap-2">
                    Complete Setup
                    <ArrowRight className="w-4 h-4" />
                  </button>
                </div>
              </motion.div>
            )}

            {step === 2 && role === 'coordinator' && (
              <motion.div
                key="step2-coord"
                initial={{ opacity: 0, x: 20 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -20 }}
              >
                <h2 className="font-heading text-xl font-bold text-text-primary mb-2">Coordinator Profile</h2>
                <p className="text-text-muted text-sm mb-6">Tell us about your organization.</p>

                <div className="mb-5">
                  <label className="label-base">Display Name</label>
                  <input
                    type="text"
                    value={formData.displayName}
                    onChange={e => setFormData(prev => ({ ...prev, displayName: e.target.value }))}
                    className="input-base"
                  />
                </div>

                <div className="mb-5">
                  <label className="label-base">Organization Name</label>
                  <input
                    type="text"
                    value={formData.organizationName}
                    onChange={e => setFormData(prev => ({ ...prev, organizationName: e.target.value }))}
                    className="input-base"
                    placeholder="e.g., Kota Relief Foundation"
                  />
                </div>

                <div className="mb-5">
                  <label className="label-base">Area of Operation</label>
                  <input
                    type="text"
                    value={formData.operatingArea}
                    onChange={e => setFormData(prev => ({ ...prev, operatingArea: e.target.value }))}
                    className="input-base"
                    placeholder="e.g., Kota, Rajasthan"
                  />
                </div>

                <div className="mb-6">
                  <label className="label-base">Contact Phone</label>
                  <input
                    type="tel"
                    value={formData.contactPhone}
                    onChange={e => setFormData(prev => ({ ...prev, contactPhone: e.target.value }))}
                    className="input-base"
                    placeholder="+91 98765 43210"
                  />
                </div>

                <div className="flex justify-between">
                  <button onClick={() => setStep(1)} className="btn-secondary flex items-center gap-2">
                    <ArrowLeft className="w-4 h-4" />
                    Back
                  </button>
                  <button onClick={handleSubmit} className="btn-primary flex items-center gap-2">
                    Complete Setup
                    <ArrowRight className="w-4 h-4" />
                  </button>
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </motion.div>
    </div>
  );
}
