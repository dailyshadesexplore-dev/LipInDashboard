'use client';

import { useState } from 'react';
import Accordion from '@mui/material/Accordion';
import AccordionSummary from '@mui/material/AccordionSummary';
import AccordionDetails from '@mui/material/AccordionDetails';
import Typography from '@mui/material/Typography';
import ExpandMoreIcon from '@mui/icons-material/ExpandMore';
import Button from '@mui/material/Button';
import { useDashboard } from '@/lib/DashboardContext';

export default function ProfileAnalysis() {
  const { profileData, isLoading } = useDashboard();
  const data = profileData?.data || null;

  const [expandedSections, setExpandedSections] = useState({});

  const toggleExpanded = (sectionName) => {
    setExpandedSections((prev) => ({
      ...prev,
      [sectionName]: !prev[sectionName],
    }));
  };

  const renderCurrent = (current, sectionName) => {
    const isExpanded = expandedSections[sectionName] || false;

    // Visual Branding - show profile picture
    if (sectionName === 'Visual Branding' && typeof current === 'object' && current !== null) {
      const profilePictureUrl = current.profile_picture || '';
      return (
        <div>
          {profilePictureUrl ? (
            <div
              style={{
                display: 'flex',
                alignItems: 'center',
                gap: '1rem',
                padding: '0.75rem',
                border: '1px solid #e8e8e8',
                borderRadius: '10px',
                backgroundColor: '#fafafa',
              }}
            >
              <img
                src={profilePictureUrl}
                alt="Profile"
                style={{
                  width: '120px',
                  height: '120px',
                  objectFit: 'cover',
                  borderRadius: '12px',
                  border: '1px solid #ddd',
                }}
              />
              <div>
                <Typography component="div" style={{ fontSize: '14px', color: '#555' }}>
                  <strong style={{ color: '#333' }}>Profile Picture:</strong> Loaded
                </Typography>
                <Typography component="div" style={{ fontSize: '13px', color: '#777', marginTop: '0.25rem' }}>
                  Banner: {current.has_custom_banner ? 'Custom' : 'Default'}
                </Typography>
              </div>
            </div>
          ) : (
            <Typography component="div" style={{ color: '#999', fontSize: '15px', fontStyle: 'italic' }}>
              No profile picture available
            </Typography>
          )}
        </div>
      );
    }

    // About Section
    if (sectionName === 'About Section' && typeof current === 'string') {
      const preview = current.length > 100 ? `${current.substring(0, 100)}...` : current;
      const hasMore = current.length > 100;

      return (
        <div>
          <Typography component="div" style={{ color: '#333', fontSize: '15px' }}>
            {isExpanded ? current : preview}
          </Typography>
          {hasMore && (
            <Button
              size="small"
              onClick={() => toggleExpanded(sectionName)}
              style={{ marginTop: '0.5rem', textTransform: 'none', fontSize: '13px' }}
            >
              {isExpanded ? 'See Less' : 'See More'}
            </Button>
          )}
        </div>
      );
    }

    // Experience Section
    if (sectionName === 'Experience Section' && Array.isArray(current)) {
      return (
        <div>
          {current.map((experience, idx) => (
            <Accordion key={idx} style={{ marginBottom: '0.5rem', boxShadow: 'none', border: '1px solid #e8e8e8' }}>
              <AccordionSummary expandIcon={<ExpandMoreIcon />}>
                <Typography style={{ fontSize: '14px', fontWeight: '600', color: '#333' }}>
                  {experience.title || experience.position || `Position ${idx + 1}`}
                  {experience.company && ` @ ${experience.company}`}
                </Typography>
              </AccordionSummary>
              <AccordionDetails>
                {Object.entries(experience).map(([key, value]) =>
                  key !== 'title' && key !== 'position' && key !== 'company' ? (
                    <Typography key={key} component="div" style={{ marginBottom: '0.3rem', fontSize: '14px', color: '#555' }}>
                      <strong style={{ color: '#333' }}>{key.replace(/_/g, ' ').replace(/\b\w/g, (l) => l.toUpperCase())}:</strong>{' '}
                      {typeof value === 'object' ? JSON.stringify(value) : value}
                    </Typography>
                  ) : null
                )}
              </AccordionDetails>
            </Accordion>
          ))}
        </div>
      );
    }

    // Skills & Endorsements
    if (sectionName === 'Skills & Endorsements' && typeof current === 'object' && current !== null) {
      return (
        <div>
          {current.skills_count && (
            <Typography component="div" style={{ marginBottom: '0.5rem', fontSize: '14px', color: '#1565c0', fontWeight: '600' }}>
              Total Skills: {current.skills_count}
            </Typography>
          )}
          {current.skills && Array.isArray(current.skills) && (
            <Typography component="div" style={{ fontSize: '14px', color: '#555' }}>
              {isExpanded ? current.skills.join(', ') : current.skills.slice(0, 10).join(', ')}
              {current.skills.length > 10 && !isExpanded && '...'}
              {current.skills.length > 10 && (
                <Button size="small" onClick={() => toggleExpanded(sectionName)} style={{ textTransform: 'none' }}>
                  {isExpanded ? 'See Less' : `See More (${current.skills.length - 10} more)`}
                </Button>
              )}
            </Typography>
          )}
        </div>
      );
    }

    // Default string handling
    if (typeof current === 'string') {
      return (
        <Typography component="div" style={{ color: '#333', fontSize: '15px' }}>
          {current}
        </Typography>
      );
    }

    // Default object handling
    if (typeof current === 'object' && current !== null) {
      return (
        <div>
          {Object.entries(current).map(([key, value]) => (
            <Typography key={key} component="div" style={{ marginBottom: '0.3rem', fontSize: '14px', color: '#555' }}>
              <strong style={{ color: '#333' }}>{key.replace(/_/g, ' ').replace(/\b\w/g, (l) => l.toUpperCase())}:</strong>{' '}
              {typeof value === 'object' ? JSON.stringify(value) : value}
            </Typography>
          ))}
        </div>
      );
    }

    return (
      <Typography component="div" style={{ color: '#999', fontSize: '15px', fontStyle: 'italic' }}>
        No data available
      </Typography>
    );
  };

  if (!data) {
    return (
      <div className="p-8">
        <h1 className="text-2xl font-light mb-4">Profile Analysis</h1>
        <p className="text-gray-600">No profile data available. Please scrape your profile first.</p>
      </div>
    );
  }

  return (
    <div className="p-4">
      <p
        style={{
          fontSize: 'large',
          display: 'flex',
          alignItems: 'center',
          gap: '1rem',
          backgroundColor: '#f4287b',
          borderRadius: '10px',
          color: 'white',
          padding: '1rem',
        }}
      >
        <span>Overall Profile Score:</span>
        <b style={{ fontSize: 'x-large' }}>{data.total_score}</b>
      </p>

      {/* Quick Wins */}
      {data.quick_wins && (
        <div style={{ marginTop: '1rem' }}>
          <div
            style={{
              backgroundColor: 'rgba(244, 110, 164, 0.38)',
              padding: '1rem',
              fontSize: '16px',
              lineHeight: '1.5rem',
              borderRadius: '10px',
            }}
          >
            <p className="font-semibold mb-2">Quick Wins</p>
            <ul className="list-disc pl-4">
              {data.quick_wins.map((item, idx) => (
                <li key={idx}>{item}</li>
              ))}
            </ul>
          </div>
        </div>
      )}

      {/* Section Scores */}
      <div style={{ marginTop: '1rem' }}>
        {data.section_scores?.map((section, idx) => (
          <Accordion key={idx} style={{ borderRadius: '10px', marginBottom: '0.5rem' }}>
            <AccordionSummary expandIcon={<ExpandMoreIcon />} style={{ height: '60px' }}>
              <Typography
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                  width: '100%',
                  fontSize: 'large',
                }}
                component="span"
              >
                <span>{section.section_name}</span>
                <span>
                  <span style={section.score > section.max_score / 2 ? { color: 'green' } : { color: 'red' }}>
                    {section.score}
                  </span>
                  /{section.max_score}
                </span>
              </Typography>
            </AccordionSummary>
            <AccordionDetails>
              {/* Current Status */}
              <div
                style={{
                  marginBottom: '1.5rem',
                  padding: '1rem 1.5rem',
                  backgroundColor: '#fafafa',
                  border: '1px solid #e0e0e0',
                  borderRadius: '10px',
                }}
              >
                <p
                  style={{
                    margin: '0 0 0.5rem 0',
                    fontWeight: '600',
                    color: '#666',
                    fontSize: '13px',
                    textTransform: 'uppercase',
                  }}
                >
                  Current Status
                </p>
                {renderCurrent(section.current, section.section_name)}
              </div>

              {/* What's Working */}
              {section.observations?.analysis && (
                <div
                  style={{
                    backgroundColor: '#f0fdf4',
                    padding: '1rem',
                    fontSize: '16px',
                    lineHeight: '1.5rem',
                    borderRadius: '10px',
                    marginBottom: '1rem',
                  }}
                >
                  <p className="font-semibold mb-2">What&apos;s Working</p>
                  <ul className="list-disc pl-4">
                    {section.observations.analysis.map((item, i) => (
                      <li key={i}>{item}</li>
                    ))}
                  </ul>
                </div>
              )}

              {/* Improvements */}
              {section.observations?.improvements && (
                <div
                  style={{
                    backgroundColor: '#e0e0e0',
                    padding: '1rem',
                    fontSize: '16px',
                    lineHeight: '1.5rem',
                    borderRadius: '10px',
                  }}
                >
                  <p className="font-semibold mb-2">AI Suggestions to Improve Score</p>
                  <ul className="list-disc pl-4">
                    {section.observations.improvements.map((item, i) => (
                      <li key={i}>{item}</li>
                    ))}
                  </ul>
                </div>
              )}
            </AccordionDetails>
          </Accordion>
        ))}
      </div>
    </div>
  );
}
