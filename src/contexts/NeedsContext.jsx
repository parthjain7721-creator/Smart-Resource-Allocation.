import { createContext, useContext, useState, useEffect, useCallback } from 'react';
import {
  collection, onSnapshot, addDoc, updateDoc, deleteDoc, doc,
  arrayUnion, serverTimestamp, query, orderBy
} from 'firebase/firestore';
import { db } from '../firebase';
import { calculateUrgencyScore } from '../hooks/useUrgencyScore';
import { SEED_NEEDS } from '../utils/seedData';

const NeedsContext = createContext(null);

export function useNeeds() {
  const context = useContext(NeedsContext);
  if (!context) throw new Error('useNeeds must be used within NeedsProvider');
  return context;
}

export function NeedsProvider({ children }) {
  const [needs, setNeeds] = useState([]);
  const [loading, setLoading] = useState(true);
  const [useDemoMode, setUseDemoMode] = useState(false);

  useEffect(() => {
    let unsubscribe;
    try {
      const q = query(collection(db, 'needs'), orderBy('createdAt', 'desc'));
      unsubscribe = onSnapshot(q, (snapshot) => {
        const needsData = snapshot.docs.map(d => ({
          id: d.id,
          ...d.data(),
          urgencyScore: calculateUrgencyScore(d.data()),
        }));
        setNeeds(needsData.length > 0 ? needsData : getDemoNeeds());
        setLoading(false);
      }, (error) => {
        console.warn('Firestore listener failed, using demo data:', error.message);
        setUseDemoMode(true);
        setNeeds(getDemoNeeds());
        setLoading(false);
      });
    } catch (err) {
      console.warn('Firestore init failed, using demo data:', err.message);
      setUseDemoMode(true);
      setNeeds(getDemoNeeds());
      setLoading(false);
    }
    return () => unsubscribe && unsubscribe();
  }, []);

  function getDemoNeeds() {
    return SEED_NEEDS.map((need, idx) => ({
      ...need,
      id: `demo-${idx}`,
      urgencyScore: calculateUrgencyScore(need),
      volunteersAssigned: need.volunteersAssigned || [],
      createdAt: new Date(Date.now() - (idx * 3600000)),
      updatedAt: new Date(),
      resolvedAt: null,
      postedBy: 'demo-coordinator',
      aiSummary: '',
      suggestedTags: [],
      contactInfo: '',
      attachmentURL: '',
    }));
  }

  const addNeed = useCallback(async (needData) => {
    if (useDemoMode) {
      const newNeed = {
        ...needData,
        id: `demo-${Date.now()}`,
        urgencyScore: calculateUrgencyScore(needData),
        volunteersAssigned: [],
        createdAt: new Date(),
        updatedAt: new Date(),
        resolvedAt: null,
        status: 'Open',
      };
      setNeeds(prev => [newNeed, ...prev]);
      return newNeed.id;
    }
    const docRef = await addDoc(collection(db, 'needs'), {
      ...needData,
      volunteersAssigned: [],
      status: 'Open',
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
      resolvedAt: null,
    });
    return docRef.id;
  }, [useDemoMode]);

  const updateNeed = useCallback(async (needId, data) => {
    if (useDemoMode) {
      setNeeds(prev => prev.map(n => n.id === needId ? { ...n, ...data, urgencyScore: calculateUrgencyScore({ ...n, ...data }) } : n));
      return;
    }
    await updateDoc(doc(db, 'needs', needId), { ...data, updatedAt: serverTimestamp() });
  }, [useDemoMode]);

  const deleteNeed = useCallback(async (needId) => {
    if (useDemoMode) {
      setNeeds(prev => prev.filter(n => n.id !== needId));
      return;
    }
    await deleteDoc(doc(db, 'needs', needId));
  }, [useDemoMode]);

  const claimNeed = useCallback(async (needId, userId) => {
    if (useDemoMode) {
      setNeeds(prev => prev.map(n => {
        if (n.id !== needId) return n;
        const assigned = [...(n.volunteersAssigned || []), userId];
        return {
          ...n,
          volunteersAssigned: assigned,
          status: assigned.length > 0 ? 'In Progress' : n.status,
        };
      }));
      return;
    }
    const needRef = doc(db, 'needs', needId);
    await updateDoc(needRef, {
      volunteersAssigned: arrayUnion(userId),
      status: 'In Progress',
      updatedAt: serverTimestamp(),
    });
  }, [useDemoMode]);

  const resolveNeed = useCallback(async (needId) => {
    if (useDemoMode) {
      setNeeds(prev => prev.map(n => n.id === needId
        ? { ...n, status: 'Resolved', resolvedAt: new Date() }
        : n));
      return;
    }
    await updateDoc(doc(db, 'needs', needId), {
      status: 'Resolved',
      resolvedAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    });
  }, [useDemoMode]);

  const value = {
    needs,
    loading,
    addNeed,
    updateNeed,
    deleteNeed,
    claimNeed,
    resolveNeed,
  };

  return (
    <NeedsContext.Provider value={value}>
      {children}
    </NeedsContext.Provider>
  );
}
