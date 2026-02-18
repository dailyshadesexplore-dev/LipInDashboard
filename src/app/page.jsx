'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { Button } from '@mui/material';
import axios from 'axios';

const API_BASE_URL = process.env.NEXT_PUBLIC_API_URL || 'http://127.0.0.1:8000';

export default function Home() {
  const router = useRouter();
  const [profileUrl, setProfileUrl] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [loadingMessage, setLoadingMessage] = useState('');

  const handleGetStarted = async () => {
    if (!profileUrl.trim()) {
      alert('Please enter your LinkedIn profile URL');
      return;
    }

    // Extract profile ID from URL
    const profileId = profileUrl.split('/in/')[1]?.split('/')[0]?.split('?')[0];

    if (!profileId) {
      alert('Invalid LinkedIn profile URL. Please use format: linkedin.com/in/your-profile');
      return;
    }

    setIsLoading(true);
    setLoadingMessage('Checking profile...');

    // Store LinkedIn URL in localStorage
    localStorage.setItem('linkedinProfileId', profileId);

    try {
      // Check if user exists
      const response = await axios.post(`${API_BASE_URL}/signin`, {
        profileURL: profileId
      });

      if (response.data.message === 'existing_user') {
        // Navigate immediately - DashboardContext will handle fetching
        router.push(`/dashboard/${profileId}/analysis`);
      } else {
        router.push(`/form/${profileId}`);
      }
    } catch (error) {
      console.error('Sign-in error:', error);
      // For new users, go to form
      router.push(`/form/${profileId}`);
    } finally {
      setIsLoading(false);
      setLoadingMessage('');
    }
  };

  return (
    <div className="min-h-screen" style={{ maxWidth: '1200px', margin: '0 auto' }}>
      <header className="p-4">
        <div className="header">
          <h3 className="text-3xl">
            <span style={{ color: 'black' }}>Lip</span>
            <span style={{ color: '#F4287B', fontWeight: 'bold' }}>In</span>
          </h3>
        </div>
      </header>

      <main className="dashboard-main py-20">
        <div className="max-w-2xl mx-auto text-center">
          <h1 className="text-4xl font-light mb-6">
            Start your LinkedIn content journey from smarter commenting to consistent content creation
          </h1>
          <p className="text-xl text-gray-600 mb-8">
            AI assistance to engage better, write faster, and build a stronger presence.
          </p>

          <div className="mb-8">
            <input
              type="text"
              value={profileUrl}
              onChange={(e) => setProfileUrl(e.target.value)}
              placeholder="Enter your LinkedIn profile URL (e.g., linkedin.com/in/your-name)"
              className="w-full max-w-md px-4 py-3 border border-gray-300 rounded-full text-center focus:outline-none focus:border-primary"
            />
          </div>

          <Button
            variant="contained"
            disabled={isLoading}
            onClick={handleGetStarted}
            sx={{
              backgroundColor: '#0B68A6',
              border: 'none',
              borderRadius: '3rem',
              color: 'white',
              padding: '1rem 3rem',
              '&:hover': {
                backgroundColor: '#095a8a',
              },
            }}
          >
            {isLoading ? loadingMessage || 'Loading...' : "Let's Begin"}
          </Button>
        </div>
      </main>
    </div>
  );
}
