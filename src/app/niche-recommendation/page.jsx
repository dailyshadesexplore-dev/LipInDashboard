'use client';

import { useState, Suspense } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import axios from 'axios';

const API_BASE_URL = process.env.NEXT_PUBLIC_API_URL || 'http://127.0.0.1:8000';

function NicheRecommendationContent() {
  const router = useRouter();
  const searchParams = useSearchParams();

  const profileId = searchParams.get('profileId');
  const dataParam = searchParams.get('data');
  const nicheData = dataParam ? JSON.parse(decodeURIComponent(dataParam)) : null;

  const [selectNiche, setSelectNiche] = useState(null);
  const [isLoading, setIsLoading] = useState(false);

  const handleSelectNiche = async (nicheTitle) => {
    setSelectNiche(nicheTitle);
    setIsLoading(true);

    // Store profileId for dashboard
    localStorage.setItem('linkedinProfileId', profileId);

    try {
      const response = await axios.post(
        `${API_BASE_URL}/SelectedNiche`,
        {
          profile_url: profileId,
          niche: nicheTitle,
        },
        {
          headers: { 'Content-Type': 'application/json' },
        }
      );

      if (response.data.success) {
        router.push(`/dashboard/${profileId}/analysis`);
      }
    } catch (error) {
      console.error('Error selecting niche:', error);
      // Navigate anyway for demo
      router.push(`/dashboard/${profileId}/analysis`);
    } finally {
      setIsLoading(false);
    }
  };

  const handleSkip = () => {
    handleSelectNiche('General');
  };

  return (
    <div style={{ width: '100%', maxWidth: '1200px', margin: '0 auto', padding: '2rem' }}>
      <header className="p-4 mb-8">
        <div className="header">
          <h3 className="text-3xl">
            <span style={{ color: 'black' }}>Lip</span>
            <span style={{ color: '#F4287B', fontWeight: 'bold' }}>In</span>
          </h3>
        </div>
      </header>

      <div>
        <h3 className="text-2xl font-light mb-4">
          Based on your profile and goals, we recommend focusing on one of these niches to maximize your LinkedIn
          presence
        </h3>

        <div className="mb-6">
          <button
            onClick={handleSkip}
            disabled={isLoading}
            style={{
              padding: '1rem',
              border: 'none',
              backgroundColor: '#d8d8d8',
              color: 'black',
              borderRadius: '8px',
              cursor: 'pointer',
            }}
          >
            Skip for now
          </button>
        </div>

        <div className="flex flex-col gap-4">
          {nicheData?.data?.niche_recommendations?.niches?.map((niche, index) => (
            <div
              key={index}
              style={{
                backgroundColor: 'white',
                borderRadius: '10px',
                padding: '1.5rem',
                boxShadow: '0 2px 8px rgba(0,0,0,0.1)',
              }}
            >
              <h3 className="text-xl font-semibold mb-2">{niche.nicheTitle}</h3>
              <p className="text-gray-600 mb-4">
                {niche.justification}
                <br />
                <span className="text-gray-500 italic">{niche.evolutionPath}</span>
                <br />
                <strong>Target Audience:</strong> {niche.targetAudience}
              </p>
              <button
                onClick={() => handleSelectNiche(niche.nicheTitle)}
                disabled={isLoading}
                style={{
                  padding: '1rem 2rem',
                  border: 'none',
                  backgroundColor: '#F4287B',
                  color: 'white',
                  borderRadius: '8px',
                  cursor: 'pointer',
                }}
              >
                {isLoading && selectNiche === niche.nicheTitle ? 'Loading...' : `Choose ${niche.nicheTitle}`}
              </button>
            </div>
          ))}
        </div>

        {(!nicheData || !nicheData?.data?.niche_recommendations?.niches) && (
          <div
            style={{
              backgroundColor: 'white',
              borderRadius: '10px',
              padding: '2rem',
              textAlign: 'center',
            }}
          >
            <p className="text-gray-600 mb-4">No niche recommendations available.</p>
            <button
              onClick={handleSkip}
              disabled={isLoading}
              style={{
                padding: '1rem 2rem',
                border: 'none',
                backgroundColor: '#F4287B',
                color: 'white',
                borderRadius: '8px',
                cursor: 'pointer',
              }}
            >
              Continue to Dashboard
            </button>
          </div>
        )}
      </div>
    </div>
  );
}

export default function NicheRecommendation() {
  return (
    <Suspense fallback={<div className="p-8 text-center">Loading...</div>}>
      <NicheRecommendationContent />
    </Suspense>
  );
}
