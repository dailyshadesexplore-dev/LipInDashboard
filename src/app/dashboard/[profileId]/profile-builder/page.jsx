'use client';

import { useState } from 'react';
import Accordion from '@mui/material/Accordion';
import AccordionSummary from '@mui/material/AccordionSummary';
import AccordionDetails from '@mui/material/AccordionDetails';
import Typography from '@mui/material/Typography';
import ExpandMoreIcon from '@mui/icons-material/ExpandMore';
import ContentCopyIcon from '@mui/icons-material/ContentCopy';
import DoneIcon from '@mui/icons-material/Done';
import InfoOutlineIcon from '@mui/icons-material/InfoOutline';
import CircularProgress from '@mui/material/CircularProgress';
import { useDashboard } from '@/lib/DashboardContext';

export default function ProfileBuilder() {
  const { nicheData: nicheResponse, isNicheLoading } = useDashboard();
  const nicheData = nicheResponse?.data || null;

  const [copiedIndex, setCopiedIndex] = useState(null);
  const [copiedAboutIndex, setCopiedAboutIndex] = useState(null);
  const [expSuggestedIndex, setExpSuggestedIndex] = useState(null);
  const [bestFor, setBestFor] = useState(null);
  const [bestForAbout, setBestForAbout] = useState(null);

  const copyToClipboard = async (text, setIndex, index) => {
    await navigator.clipboard.writeText(text);
    setIndex(index);
    setTimeout(() => setIndex(null), 2000);
  };

  // Show loading state while niche data is being fetched
  if (isNicheLoading) {
    return (
      <div className="p-8 flex flex-col items-center justify-center" style={{ minHeight: '50vh' }}>
        <CircularProgress size={48} sx={{ color: '#F4287B' }} />
        <p className="text-gray-600 mt-4">Loading profile builder recommendations...</p>
      </div>
    );
  }

  if (!nicheData) {
    return (
      <div className="p-8">
        <h1 className="text-2xl font-light mb-4">Profile Builder</h1>
        <p className="text-gray-600">No data available. Please complete the onboarding form first.</p>
      </div>
    );
  }
  if (nicheData?.length === 0) {
    console.log(nicheData);
  }

  return (
    <div className="p-4">
      {/* Headline Section */}
      <div className="mb-8">
        <h3 className="text-xl font-semibold mb-4">Improve the headline to boost your personal brand</h3>
        <div
          style={{
            backgroundColor: 'white',
            borderRadius: '8px',
            padding: '1rem',
            maxHeight: '300px',
            overflow: 'auto',
          }}
          className="hide-scrollbar"
        >
          <p className="text-gray-500 italic mb-4">Current headline: {nicheData?.headline?.current}</p>
          {nicheData?.headline?.suggestions?.map((item, index) => (
            <div
              key={index}
              style={{
                display: 'flex',
                justifyContent: 'space-between',
                alignItems: 'center',
                padding: '10px',
                borderBottom: '1px solid #eee',
              }}
            >
              <div style={{ display: 'flex', position: 'relative', gap: '10px', alignItems: 'center', flex: 1 }}>
                <p>{item.recommendation}</p>
                <p className="text-gray-400 italic">{item.confidenceScore}</p>
                <button
                  onClick={() => setBestFor(bestFor === index ? null : index)}
                  style={{ background: 'none', border: 'none', cursor: 'pointer', padding: '4px' }}
                >
                  <InfoOutlineIcon style={{ fontSize: '20px' }} />
                </button>
                {bestFor === index && (
                  <div
                    style={{
                      position: 'absolute',
                      top: '100%',
                      left: '50%',
                      transform: 'translateX(-50%)',
                      backgroundColor: '#333',
                      color: 'white',
                      padding: '8px 12px',
                      borderRadius: '6px',
                      fontSize: '12px',
                      whiteSpace: 'nowrap',
                      zIndex: 1000,
                      marginTop: '5px',
                    }}
                  >
                    {item.bestFor}
                  </div>
                )}
              </div>
              <button
                onClick={() => copyToClipboard(item.recommendation, setCopiedIndex, index)}
                className="px-3 py-1 bg-gray-100 rounded hover:bg-gray-200"
              >
                {copiedIndex === index ? 'Copied!' : 'Copy'}
              </button>
            </div>
          ))}
        </div>
      </div>

      {/* About Section */}
      <div className="mb-8">
        <h3 className="text-xl font-semibold mb-4">Improve the About Section to boost your personal brand</h3>
        <div
          style={{
            backgroundColor: 'white',
            borderRadius: '8px',
            padding: '1rem',
            maxHeight: '35vh',
            overflow: 'auto',
          }}
          className="hide-scrollbar"
        >
          <p className="text-gray-500 italic mb-4">Current About Section: {nicheData?.about?.current}</p>
          {nicheData?.about?.suggestions?.map((item, index) => (
            <div
              key={index}
              style={{
                display: 'flex',
                justifyContent: 'space-between',
                alignItems: 'center',
                padding: '10px',
                borderBottom: '1px solid #eee',
              }}
            >
              <div style={{ display: 'flex', position: 'relative', gap: '10px', alignItems: 'center', flex: 1 }}>
                <p>{item.recommendation}</p>
                <p className="text-gray-400 italic">{item.confidenceScore}</p>
                <button
                  onClick={() => setBestForAbout(bestForAbout === index ? null : index)}
                  style={{ background: 'none', border: 'none', cursor: 'pointer', padding: '4px' }}
                >
                  <InfoOutlineIcon style={{ fontSize: '20px' }} />
                </button>
                {bestForAbout === index && (
                  <div
                    style={{
                      position: 'absolute',
                      top: '100%',
                      left: '50%',
                      transform: 'translateX(-50%)',
                      backgroundColor: '#333',
                      color: 'white',
                      padding: '8px 12px',
                      borderRadius: '6px',
                      fontSize: '12px',
                      whiteSpace: 'nowrap',
                      zIndex: 1000,
                      marginTop: '5px',
                    }}
                  >
                    {item.bestFor}
                  </div>
                )}
              </div>
              <button
                onClick={() => copyToClipboard(item.recommendation, setCopiedAboutIndex, index)}
                className="px-3 py-1 bg-gray-100 rounded hover:bg-gray-200"
              >
                {copiedAboutIndex === index ? 'Copied!' : 'Copy'}
              </button>
            </div>
          ))}
        </div>
      </div>

      {/* Experience Section */}
      <div className="mb-8">
        <h3 className="text-xl font-semibold mb-4">
          Improve the position-wise experience description and keywords
        </h3>
        <div
          style={{
            backgroundColor: 'white',
            borderRadius: '8px',
            padding: '1rem',
          }}
        >
          {nicheData?.experience?.positions?.map((position, index) => (
            <Accordion key={index}>
              <AccordionSummary expandIcon={<ExpandMoreIcon />}>
                <Typography component="span">{position.role}</Typography>
              </AccordionSummary>
              <AccordionDetails>
                {position.company && (
                  <p>
                    <b>Company Name:</b> {position.company}
                  </p>
                )}
                {position.current && (
                  <p className="italic">
                    <b>Current Description:</b> {position.current}
                  </p>
                )}
                {position.keywords && (
                  <p>
                    <b>Keywords to have:</b> {position.keywords?.join(', ')}
                  </p>
                )}
                {position.suggestions?.map((suggestion, j) => (
                  <div
                    key={j}
                    id={`suggestion-${index}-${j}`}
                    style={{
                      marginBottom: '1rem',
                      padding: '1rem',
                      backgroundColor: '#f9f9f9',
                      borderRadius: '8px',
                    }}
                  >
                    <p>
                      <b>Profile Headline:</b> {suggestion.profileHeadline}
                    </p>
                    <p>
                      <b>Company Overview:</b> {suggestion.companyOverview}
                    </p>
                    <b>Suggestions for description:</b>
                    <ul style={{ padding: '1rem', lineHeight: '25px' }}>
                      {suggestion.bulletPoints?.map((point, k) => (
                        <li key={k}>{point}</li>
                      ))}
                    </ul>
                    <button
                      style={{ background: 'transparent', border: 'none', cursor: 'pointer' }}
                      onClick={async () => {
                        setExpSuggestedIndex(`${index}-${j}`);
                        const element = document.getElementById(`suggestion-${index}-${j}`);
                        await navigator.clipboard.writeText(element?.innerText || '');
                        setTimeout(() => setExpSuggestedIndex(null), 2000);
                      }}
                    >
                      {expSuggestedIndex === `${index}-${j}` ? (
                        <DoneIcon color="secondary" />
                      ) : (
                        <ContentCopyIcon color="secondary" fontSize="medium" />
                      )}
                    </button>
                  </div>
                ))}
              </AccordionDetails>
            </Accordion>
          ))}
        </div>
      </div>

      {/* Skills Section */}
      <div className="mb-8">
        <h3 className="text-xl font-semibold mb-4">Improve the skills to boost your personal brand</h3>
        <div
          style={{
            backgroundColor: 'white',
            borderRadius: '8px',
            padding: '1rem',
          }}
        >
          <p className="text-gray-500 italic mb-4">Current skills: {nicheData?.skills?.current?.join(', ')}</p>
          <div
            style={{
              display: 'flex',
              justifyContent: 'space-between',
              alignItems: 'center',
              padding: '10px',
              borderBottom: '1px solid #eee',
            }}
          >
            <p>
              <b>Skills to prioritize:</b> {nicheData?.skills?.skillsToPrioritize?.join(', ')}
            </p>
            <button
              onClick={() => {
                navigator.clipboard.writeText(nicheData?.skills?.skillsToPrioritize?.join(', ') || '');
              }}
              style={{ background: 'transparent', border: 'none', cursor: 'pointer' }}
            >
              <ContentCopyIcon color="secondary" />
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
