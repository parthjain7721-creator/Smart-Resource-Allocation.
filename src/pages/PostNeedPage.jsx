import { useState, useEffect } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { motion } from 'framer-motion';
import { useAuth } from '../contexts/AuthContext';
import { useNeeds } from '../contexts/NeedsContext';
import { useToast } from '../contexts/ToastContext';
import { calculateUrgencyScore } from '../hooks/useUrgencyScore';
import { CATEGORY_OPTIONS, URGENCY_COLORS } from '../utils/seedData';
import {
  MapPin, Upload, Sparkles, ArrowLeft, Save, Loader2
} from 'lucide-react';

const URGENCY_LEVELS = ['Low', 'Medium', 'High', 'Critical'];

export default function PostNeedPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { userProfile } = useAuth();
  const { needs, addNeed, updateNeed } = useNeeds();
  const toast = useToast();

  const isEditing = !!id;
  const existingNeed = isEditing ? needs.find(n => n.id === id) : null;

  const [loading, setLoading] = useState(false);
  const [aiLoading, setAiLoading] = useState(false);
  const [form, setForm] = useState({
    title: '',
    description: '',
    category: 'Food',
    urgencyLevel: 'Medium',
    volunteersNeeded: 5,
    deadline: '',
    location: { address: '', lat: 25.2138, lng: 75.8648 },
    contactInfo: '',
    attachmentURL: '',
    aiSummary: '',
    suggestedTags: [],
  });

  useEffect(() => {
    if (existingNeed) {
      setForm({
        title: existingNeed.title || '',
        description: existingNeed.description || '',
        category: existingNeed.category || 'Food',
        urgencyLevel: existingNeed.urgencyLevel || 'Medium',
        volunteersNeeded: existingNeed.volunteersNeeded || 5,
        deadline: existingNeed.deadline ? new Date(existingNeed.deadline).toISOString().slice(0, 16) : '',
        location: existingNeed.location || { address: '', lat: 25.2138, lng: 75.8648 },
        contactInfo: existingNeed.contactInfo || '',
        attachmentURL: existingNeed.attachmentURL || '',
        aiSummary: existingNeed.aiSummary || '',
        suggestedTags: existingNeed.suggestedTags || [],
      });
    }
  }, [existingNeed]);

  const handleChange = (field, value) => {
    setForm(prev => ({ ...prev, [field]: value }));
  };

  const liveScore = calculateUrgencyScore({
    ...form,
    volunteersAssigned: existingNeed?.volunteersAssigned || [],
    createdAt: existingNeed?.createdAt || new Date(),
  });

  const handleAISuggest = async () => {
    if (!form.description) {
      toast.error('Please enter a description first');
      return;
    }
    setAiLoading(true);

    // Simulate Gemini API call
    setTimeout(() => {
      const summary = `Urgent ${form.category.toLowerCase()} support needed. ${form.title}. Volunteers required for immediate assistance at the specified location.`;
      const tags = [form.category, 'Urgent', 'Community', 'Relief'].filter((v, i, a) => a.indexOf(v) === i);
      setForm(prev => ({ ...prev, aiSummary: summary, suggestedTags: tags }));
      setAiLoading(false);
      toast.success('AI suggestions generated!');
    }, 1500);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!form.title || !form.description) {
      toast.error('Title and description are required');
      return;
    }

    setLoading(true);

    try {
      const needData = {
        ...form,
        postedBy: userProfile?.uid || 'demo-coordinator',
        deadline: form.deadline ? new Date(form.deadline) : null,
      };

      if (isEditing) {
        await updateNeed(id, needData);
        toast.success('Need updated successfully!');
      } else {
        await addNeed(needData);
        toast.success('Need posted successfully! 🎉');
      }

      navigate('/coordinator');
    } catch (err) {
      toast.error('Failed to save need');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="max-w-3xl mx-auto">
      {/* Back button */}
      <button
        onClick={() => navigate(-1)}
        className="flex items-center gap-2 text-text-muted hover:text-text-primary transition-colors text-sm mb-6"
      >
        <ArrowLeft className="w-4 h-4" />
        Back
      </button>

      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="card-base p-6 md:p-8"
      >
        <h1 className="font-heading text-2xl font-bold text-text-primary mb-1">
          {isEditing ? 'Edit Need' : 'Post a New Need'}
        </h1>
        <p className="text-text-muted text-sm mb-6">
          {isEditing ? 'Update the community need details.' : 'Describe the community need and we\'ll help match volunteers.'}
        </p>

        <form onSubmit={handleSubmit} className="space-y-5">
          {/* Title */}
          <div>
            <label className="label-base">Title *</label>
            <input
              type="text"
              value={form.title}
              onChange={e => handleChange('title', e.target.value)}
              className="input-base"
              placeholder="e.g., Emergency Food Packets for Flood Victims"
              required
            />
          </div>

          {/* Description + AI */}
          <div>
            <label className="label-base">Description *</label>
            <textarea
              value={form.description}
              onChange={e => handleChange('description', e.target.value)}
              onBlur={() => form.description.length > 20 && !form.aiSummary && handleAISuggest()}
              className="input-base min-h-[120px] resize-y"
              placeholder="Describe the need in detail..."
              required
            />
          </div>

          {/* AI Summary Preview */}
          {(form.aiSummary || aiLoading) && (
            <motion.div
              initial={{ opacity: 0, height: 0 }}
              animate={{ opacity: 1, height: 'auto' }}
              className="bg-blue-50 border border-blue-100 rounded-xl p-4"
            >
              <div className="flex items-center gap-2 mb-2">
                <Sparkles className="w-4 h-4 text-primary" />
                <span className="text-sm font-semibold text-primary">AI Summary</span>
              </div>
              {aiLoading ? (
                <div className="flex items-center gap-2 text-sm text-text-muted">
                  <Loader2 className="w-4 h-4 animate-spin" />
                  Generating AI summary...
                </div>
              ) : (
                <>
                  <p className="text-sm text-text-primary">{form.aiSummary}</p>
                  {form.suggestedTags.length > 0 && (
                    <div className="flex flex-wrap gap-1.5 mt-2">
                      {form.suggestedTags.map(tag => (
                        <span key={tag} className="px-2 py-0.5 bg-primary/10 text-primary text-xs rounded-full font-medium">{tag}</span>
                      ))}
                    </div>
                  )}
                </>
              )}
            </motion.div>
          )}

          <button
            type="button"
            onClick={handleAISuggest}
            disabled={aiLoading}
            className="btn-secondary !text-xs flex items-center gap-1.5"
          >
            <Sparkles className="w-3.5 h-3.5" />
            {aiLoading ? 'Generating...' : 'AI Suggest Tags'}
          </button>

          {/* Category + Urgency row */}
          <div className="grid md:grid-cols-2 gap-5">
            <div>
              <label className="label-base">Category</label>
              <select
                value={form.category}
                onChange={e => handleChange('category', e.target.value)}
                className="input-base"
              >
                {CATEGORY_OPTIONS.map(cat => (
                  <option key={cat} value={cat}>{cat}</option>
                ))}
              </select>
            </div>
            <div>
              <label className="label-base">Urgency Level</label>
              <div className="flex gap-2">
                {URGENCY_LEVELS.map(level => (
                  <button
                    key={level}
                    type="button"
                    onClick={() => handleChange('urgencyLevel', level)}
                    className={`flex-1 py-2 rounded-lg text-xs font-medium transition-all border ${
                      form.urgencyLevel === level
                        ? 'text-white border-transparent shadow-sm'
                        : 'bg-white border-border text-text-muted hover:bg-gray-50'
                    }`}
                    style={form.urgencyLevel === level ? { backgroundColor: URGENCY_COLORS[level] } : {}}
                  >
                    {level}
                  </button>
                ))}
              </div>
            </div>
          </div>

          {/* Volunteers + Deadline */}
          <div className="grid md:grid-cols-2 gap-5">
            <div>
              <label className="label-base">Volunteers Needed</label>
              <input
                type="number"
                value={form.volunteersNeeded}
                onChange={e => handleChange('volunteersNeeded', parseInt(e.target.value) || 1)}
                className="input-base"
                min="1"
                max="100"
              />
            </div>
            <div>
              <label className="label-base">Deadline</label>
              <input
                type="datetime-local"
                value={form.deadline}
                onChange={e => handleChange('deadline', e.target.value)}
                className="input-base"
              />
            </div>
          </div>

          {/* Location */}
          <div>
            <label className="label-base">Location</label>
            <div className="flex gap-2">
              <input
                type="text"
                value={form.location.address}
                onChange={e => handleChange('location', { ...form.location, address: e.target.value })}
                className="input-base flex-1"
                placeholder="Enter address or use autocomplete"
              />
              <button
                type="button"
                onClick={() => {
                  handleChange('location', { address: 'Kota, Rajasthan', lat: 25.2138, lng: 75.8648 });
                  toast.info('Using default location');
                }}
                className="btn-secondary !px-3 flex items-center gap-1.5"
              >
                <MapPin className="w-4 h-4" />
              </button>
            </div>
          </div>

          {/* Contact Info */}
          <div>
            <label className="label-base">Contact Info</label>
            <input
              type="text"
              value={form.contactInfo}
              onChange={e => handleChange('contactInfo', e.target.value)}
              className="input-base"
              placeholder="Phone or email for volunteers to reach coordinator"
            />
          </div>

          {/* Image Upload */}
          <div>
            <label className="label-base">Attachment</label>
            <div className="border-2 border-dashed border-border rounded-xl p-6 text-center hover:border-primary/40 transition-colors cursor-pointer">
              <Upload className="w-8 h-8 text-text-muted mx-auto mb-2" />
              <p className="text-sm text-text-muted">Click to upload or drag and drop</p>
              <p className="text-xs text-text-muted mt-1">PNG, JPG up to 5MB</p>
            </div>
          </div>

          {/* Live Urgency Score */}
          <div className="bg-bg-gray rounded-xl p-4 flex items-center justify-between">
            <div>
              <span className="text-sm font-medium text-text-primary">Live Urgency Score</span>
              <p className="text-xs text-text-muted">Updates as you fill in the form</p>
            </div>
            <div
              className="w-14 h-14 rounded-full flex items-center justify-center text-white text-xl font-bold shadow-md"
              style={{ backgroundColor: URGENCY_COLORS[form.urgencyLevel] }}
            >
              {liveScore}
            </div>
          </div>

          {/* Submit */}
          <div className="flex gap-3 pt-2">
            <button
              type="button"
              onClick={() => navigate(-1)}
              className="btn-secondary"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={loading}
              className="btn-primary flex items-center gap-2 flex-1 justify-center"
            >
              {loading ? (
                <Loader2 className="w-4 h-4 animate-spin" />
              ) : (
                <Save className="w-4 h-4" />
              )}
              {loading ? 'Saving...' : isEditing ? 'Update Need' : 'Post Need'}
            </button>
          </div>
        </form>
      </motion.div>
    </div>
  );
}
