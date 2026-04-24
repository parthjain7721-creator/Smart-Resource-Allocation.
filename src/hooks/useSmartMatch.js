import { useMemo } from 'react';

/**
 * Calculate the distance in km between two lat/lng points using Haversine formula.
 */
function haversineDistance(lat1, lng1, lat2, lng2) {
  const R = 6371; // Earth radius in km
  const dLat = ((lat2 - lat1) * Math.PI) / 180;
  const dLng = ((lng2 - lng1) * Math.PI) / 180;
  const a =
    Math.sin(dLat / 2) ** 2 +
    Math.cos((lat1 * Math.PI) / 180) *
    Math.cos((lat2 * Math.PI) / 180) *
    Math.sin(dLng / 2) ** 2;
  return R * 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
}

/**
 * Smart matching algorithm: scores each open need against a volunteer profile.
 * matchScore =
 *   skillsOverlap ? 40 : 0
 *   + distanceScore (30 if <5km, 20 if <20km, 10 if <50km, 0 else)
 *   + availabilityMatch ? 15 : 0
 *   + (urgencyScore / 100 * 15)
 *
 * Returns top 3 matches with percentage.
 */
export function useSmartMatch(volunteerProfile, needs) {
  return useMemo(() => {
    if (!volunteerProfile || !needs || needs.length === 0) return [];

    const volSkills = volunteerProfile.skills || [];
    const volLat = volunteerProfile.location?.lat;
    const volLng = volunteerProfile.location?.lng;
    const volAvailability = volunteerProfile.availability || [];

    // Category-to-skill mapping
    const categorySkillMap = {
      'Food': ['Food', 'General Labor'],
      'Medical': ['Medical', 'Counseling'],
      'Shelter': ['General Labor', 'Construction'],
      'Transport': ['Transport'],
      'Education': ['Education', 'Tech', 'Translation'],
      'Infrastructure': ['Construction', 'General Labor', 'Tech'],
      'Mental Health': ['Counseling', 'Elder Care', 'Childcare'],
      'Other': volSkills, // any skill matches
    };

    const openNeeds = needs.filter(n => n.status !== 'Resolved');

    const scored = openNeeds.map(need => {
      let score = 0;

      // Skills overlap (40 pts)
      const relevantSkills = categorySkillMap[need.category] || [];
      const hasSkillMatch = volSkills.some(s => relevantSkills.includes(s));
      if (hasSkillMatch) score += 40;

      // Distance score (30 pts)
      if (volLat && volLng && need.location?.lat && need.location?.lng) {
        const dist = haversineDistance(volLat, volLng, need.location.lat, need.location.lng);
        if (dist < 5) score += 30;
        else if (dist < 20) score += 20;
        else if (dist < 50) score += 10;
      } else {
        // No location data, give partial credit
        score += 15;
      }

      // Availability match (15 pts) — simplified: if volunteer has any availability, match
      if (volAvailability.length > 0) score += 15;

      // Urgency contribution (15 pts)
      score += ((need.urgencyScore || 0) / 100) * 15;

      return {
        need,
        matchScore: Math.round(score),
        matchPercentage: Math.round((score / 100) * 100),
      };
    });

    // Sort by matchScore descending and return top 3
    scored.sort((a, b) => b.matchScore - a.matchScore);
    return scored.slice(0, 3);
  }, [volunteerProfile, needs]);
}

export default useSmartMatch;
