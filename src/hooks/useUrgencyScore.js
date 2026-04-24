const CATEGORY_WEIGHT = {
  'Medical': 1.0,
  'Shelter': 0.9,
  'Food': 0.85,
  'Mental Health': 0.8,
  'Transport': 0.7,
  'Infrastructure': 0.65,
  'Education': 0.6,
  'Other': 0.5,
};

const URGENCY_LEVEL_WEIGHT = {
  'Critical': 1.0,
  'High': 0.75,
  'Medium': 0.5,
  'Low': 0.25,
};

/**
 * Calculate a composite urgency score (0–100) for a need.
 * Formula:
 *   (categoryWeight * 25) +
 *   (urgencyLevelWeight * 30) +
 *   (timeDecay: 20 if >24h, 10 if >6h, 0 otherwise) +
 *   (volunteerGapRatio * 25)
 */
export function calculateUrgencyScore(need) {
  if (!need) return 0;

  const catWeight = CATEGORY_WEIGHT[need.category] || 0.5;
  const levelWeight = URGENCY_LEVEL_WEIGHT[need.urgencyLevel] || 0.25;

  // Time decay
  let createdAt = need.createdAt;
  if (createdAt?.toDate) createdAt = createdAt.toDate();
  else if (createdAt?.seconds) createdAt = new Date(createdAt.seconds * 1000);
  else if (typeof createdAt === 'string') createdAt = new Date(createdAt);
  else if (!(createdAt instanceof Date)) createdAt = new Date();

  const hoursElapsed = (Date.now() - createdAt.getTime()) / (1000 * 60 * 60);
  const timeScore = hoursElapsed > 24 ? 20 : hoursElapsed > 6 ? 10 : 0;

  // Volunteer gap ratio
  const needed = need.volunteersNeeded || 1;
  const assigned = (need.volunteersAssigned || []).length;
  const gapRatio = Math.max(0, (needed - assigned) / needed);

  const score = (catWeight * 25) + (levelWeight * 30) + timeScore + (gapRatio * 25);

  return Math.min(100, Math.round(score));
}

/**
 * Hook version for use in React components
 */
export function useUrgencyScore(need) {
  return calculateUrgencyScore(need);
}

export default useUrgencyScore;
