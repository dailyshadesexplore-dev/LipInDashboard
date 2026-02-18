'use client';

import { createContext, useContext, useState, useEffect, useRef } from 'react';
import axios from 'axios';

const API_BASE_URL = process.env.NEXT_PUBLIC_API_URL || 'http://127.0.0.1:8000';

const DashboardContext = createContext(null);

// Global fetch promise to prevent duplicate calls across remounts
let globalFetchPromise = null;
let globalFetchProfileId = null;
let globalProfileData = null;
let globalNicheData = null;

export function DashboardProvider({ children }) {
  const [profileId, setProfileId] = useState(null);
  const [profileData, setProfileData] = useState(globalProfileData);
  const [nicheData, setNicheData] = useState(globalNicheData);
  const [isLoading, setIsLoading] = useState(true);
  const [isNicheLoading, setIsNicheLoading] = useState(true);
  const [error, setError] = useState(null);
  const mountedRef = useRef(true);

  // Load profileId from localStorage on mount
  useEffect(() => {
    mountedRef.current = true;

    const storedProfileId = localStorage.getItem('linkedinProfileId');

    if (storedProfileId) {
      setProfileId(storedProfileId);

      // If we already have global data for this profile, use it
      if (globalFetchProfileId === storedProfileId) {
        if (globalProfileData) {
          setProfileData(globalProfileData);
          setIsLoading(false);
        }
        if (globalNicheData) {
          setNicheData(globalNicheData);
          setIsNicheLoading(false);
        }
      }
    } else {
      setIsLoading(false);
      setIsNicheLoading(false);
    }

    return () => {
      mountedRef.current = false;
    };
  }, []);

  // Fetch data when profileId is set
  useEffect(() => {
    if (!profileId) {
      setIsLoading(false);
      setIsNicheLoading(false);
      return;
    }

    // If we already have data for this profile, use it
    if (globalFetchProfileId === profileId && globalProfileData && globalNicheData) {
      setProfileData(globalProfileData);
      setNicheData(globalNicheData);
      setIsLoading(false);
      setIsNicheLoading(false);
      return;
    }

    // Check if a fetch is already in progress for this profile
    if (globalFetchPromise && globalFetchProfileId === profileId) {
      console.log('Fetch already in progress, waiting...');
      return;
    }

    setIsLoading(true);
    setIsNicheLoading(true);
    setError(null);

    // Start fetching
    globalFetchProfileId = profileId;

    const fetchData = async () => {
      console.log('Fetching dashboard data for:', profileId);
      const startTime = Date.now();

      // Fetch both APIs in parallel for faster loading
      const scoreProfilePromise = axios.get(`${API_BASE_URL}/profile_analyst/score_profile`, {
        params: { profile_url: profileId },
        timeout: 120000,
      });

      const profileBuilderPromise = axios.get(`${API_BASE_URL}/profileBuilder`, {
        params: { profile_url: profileId },
        timeout: 180000,
      });

      console.log('Starting parallel API calls: score_profile + profileBuilder');

      // Handle score_profile result
      scoreProfilePromise
        .then((profileResponse) => {
          globalProfileData = profileResponse.data;
          if (mountedRef.current) {
            setProfileData(profileResponse.data);
            setIsLoading(false);
          }
          console.log('Profile analysis completed in:', (Date.now() - startTime) / 1000, 'seconds');
        })
        .catch((err) => {
          console.error('Profile analysis failed:', err.message);
          if (mountedRef.current) {
            setError('Failed to load profile analysis');
            setIsLoading(false);
          }
        });

      // Handle profileBuilder result
      profileBuilderPromise
        .then((nicheResponse) => {
          globalNicheData = nicheResponse.data;
          if (mountedRef.current) {
            setNicheData(nicheResponse.data);
            setIsNicheLoading(false);
          }
          console.log('Profile builder completed in:', (Date.now() - startTime) / 1000, 'seconds');
        })
        .catch((err) => {
          console.error('Profile builder failed:', err.message);
          if (mountedRef.current) {
            setIsNicheLoading(false);
          }
        });

      // Wait for both to complete (for the global promise tracking)
      await Promise.allSettled([scoreProfilePromise, profileBuilderPromise]);
      console.log('All API calls completed in:', (Date.now() - startTime) / 1000, 'seconds');
    };

    globalFetchPromise = fetchData();
    globalFetchPromise.finally(() => {
      if (globalFetchProfileId === profileId) {
        globalFetchPromise = null;
      }
    });
  }, [profileId]);

  // Function to force refresh data
  const refreshData = () => {
    globalProfileData = null;
    globalNicheData = null;
    globalFetchPromise = null;
    globalFetchProfileId = null;

    setProfileData(null);
    setNicheData(null);
    setIsLoading(true);
    setIsNicheLoading(true);
    setError(null);

    // Re-trigger fetch
    const currentProfileId = profileId;
    setProfileId(null);
    setTimeout(() => setProfileId(currentProfileId), 0);
  };

  return (
    <DashboardContext.Provider
      value={{
        profileData,
        nicheData,
        isLoading,
        isNicheLoading,
        error,
        profileId,
        refreshData,
      }}
    >
      {children}
    </DashboardContext.Provider>
  );
}

export function useDashboard() {
  const context = useContext(DashboardContext);
  if (!context) {
    throw new Error('useDashboard must be used within a DashboardProvider');
  }
  return context;
}
