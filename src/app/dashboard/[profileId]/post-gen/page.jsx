'use client';

import { useState } from 'react';
import { useParams } from 'next/navigation';
import axios from 'axios';
import ContentCopyIcon from '@mui/icons-material/ContentCopy';
import PostPreview from '@/components/PostPreview';

const API_BASE_URL = process.env.NEXT_PUBLIC_API_URL || 'http://127.0.0.1:8000';

export default function PostGen() {
  const params = useParams();
  const profileId = params.profileId;

  const [inputValue, setInputValue] = useState('');
  const [conversation, setConversation] = useState([]);
  const [isLoading, setIsLoading] = useState(false);
  const [attachments, setAttachments] = useState([]);
  const [attachPanelOpen, setAttachPanelOpen] = useState(false);

  const handleAiContent = async () => {
    if (!inputValue.trim()) return;

    setIsLoading(true);
    const userMessage = inputValue;
    setConversation((prev) => [...prev, userMessage]);
    setInputValue('');

    const userMessageHistory = conversation.filter((_, index) => index % 2 === 0);

    const formData = new FormData();
    formData.append('profile_url', profileId || '');
    formData.append('prompt', userMessage);
    formData.append('tone', 'Professional, positive, conversational tone');
    formData.append(
      'language',
      'Use American English with plain, conversational language. Short sentences, common vocabulary, American spelling (color, organize), friendly and easy to understand.'
    );
    formData.append('history', JSON.stringify(userMessageHistory));

    if (Array.isArray(attachments)) {
      attachments.forEach((file) => {
        if (file instanceof File) {
          formData.append('attachments', file);
        }
      });
    }

    try {
      const response = await axios.post(`${API_BASE_URL}/postGenerator`, formData, {
        headers: { 'Content-Type': 'multipart/form-data' },
      });
      setConversation((prev) => [...prev, response.data.response]);
    } catch (error) {
      console.error('Error:', error.response?.data || error);
      setConversation((prev) => [...prev, 'Sorry, something went wrong. Please try again.']);
    } finally {
      setIsLoading(false);
    }
  };

  const handleKeyPress = (e) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleAiContent();
    }
  };

  const latestAiResponse = conversation.filter((_, index) => index % 2 !== 0).slice(-1)[0] || '';

  return (
    <div className="flex gap-4" style={{ height: '94vh' }}>
      {/* Chat Section */}
      <div
        style={{
          width: '58%',
          background: 'white',
          position: 'relative',
          padding: '1rem',
          borderRadius: '1rem',
        }}
      >
        {/* Chat Messages */}
        <div
          style={{
            position: 'absolute',
            top: '10px',
            width: '100%',
            left: '0',
            overflowY: 'scroll',
            height: '80vh',
            padding: '1rem',
            boxSizing: 'border-box',
          }}
          className="hide-scrollbar"
        >
          {conversation.map((msg, index) => (
            <div
              key={index}
              style={{
                display: 'flex',
                justifyContent: index % 2 === 0 ? 'flex-end' : 'flex-start',
                marginBottom: '1rem',
                padding: '0.2rem',
              }}
            >
              <span
                style={{
                  fontSize: '12px',
                  fontWeight: '500',
                  padding: '1rem',
                  borderRadius: index % 2 === 0 ? '15px 15px 5px 15px' : '15px 15px 15px 5px',
                  backgroundColor: index % 2 === 0 ? '#DCF8C6' : '#F1F0F0',
                  maxWidth: '60%',
                }}
              >
                <p>{msg}</p>
                {index % 2 !== 0 && (
                  <button
                    style={{ border: 'none', background: 'transparent', cursor: 'pointer' }}
                    onClick={() => navigator.clipboard.writeText(msg)}
                  >
                    <ContentCopyIcon fontSize="small" />
                  </button>
                )}
              </span>
            </div>
          ))}

          {isLoading && (
            <div style={{ display: 'flex', justifyContent: 'flex-start', marginBottom: '1rem' }}>
              <p
                style={{
                  fontSize: '12px',
                  fontWeight: '500',
                  padding: '1rem',
                  borderRadius: '15px 15px 15px 5px',
                  backgroundColor: '#F1F0F0',
                }}
              >
                Typing...
              </p>
            </div>
          )}
        </div>

        {/* Input Area */}
        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-evenly',
            position: 'absolute',
            bottom: '10px',
            left: '0',
            width: '100%',
          }}
        >
          <textarea
            style={{
              outline: 'none',
              width: '85%',
              height: '100px',
              backgroundColor: '#FCF9F9',
              border: 'none',
              borderRadius: '0.5rem',
              padding: '1rem',
              resize: 'none',
            }}
            value={inputValue}
            onChange={(e) => setInputValue(e.target.value)}
            onKeyPress={handleKeyPress}
            placeholder="Ask AI for Post Ideas..."
            disabled={isLoading}
          />
          <div
            style={{
              display: 'flex',
              flexDirection: 'column',
              gap: '0.5rem',
              alignItems: 'flex-end',
              position: 'relative',
            }}
          >
            <button className="px-3 py-1 bg-gray-100 rounded text-sm">Tone</button>
            <button className="px-3 py-1 bg-gray-100 rounded text-sm">Accent</button>
            <button
              className="px-3 py-1 bg-gray-100 rounded text-sm"
              onClick={() => setAttachPanelOpen(!attachPanelOpen)}
            >
              Attach
            </button>
            <button
              className="px-3 py-2 bg-primary text-white rounded text-sm disabled:opacity-50"
              onClick={handleAiContent}
              disabled={isLoading || !inputValue.trim()}
            >
              {isLoading ? 'Sending...' : 'Submit'}
            </button>

            {attachPanelOpen && (
              <div
                style={{
                  position: 'absolute',
                  bottom: '60px',
                  right: '0',
                  width: '200px',
                  backgroundColor: 'white',
                  boxShadow: '0 4px 8px rgba(246, 110, 165, 0.2)',
                  borderRadius: '1rem',
                  padding: '1rem',
                }}
              >
                <input
                  type="file"
                  multiple
                  onChange={(e) => setAttachments(Array.from(e.target.files || []))}
                />
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Preview Section */}
      <div
        style={{
          width: '38%',
          background: 'white',
          borderRadius: '1rem',
          padding: '0.5rem',
        }}
      >
        <div
          style={{
            display: 'flex',
            flexDirection: 'column',
            gap: '1rem',
          }}
        >
          <div
            style={{
              width: '100%',
              height: '50vh',
              borderRadius: '0.5rem',
              border: '2px solid #f7f7f7',
            }}
          >
            <PostPreview content={latestAiResponse} />
          </div>

          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-evenly' }}>
            <button
              onClick={() => navigator.clipboard.writeText(latestAiResponse)}
              style={{
                width: '40%',
                border: 'none',
                height: '45px',
                borderRadius: '0.5rem',
                backgroundColor: '#f0f0f0',
                cursor: 'pointer',
              }}
            >
              Copy Content
            </button>
            <button
              style={{
                width: '40%',
                border: 'none',
                height: '45px',
                borderRadius: '0.5rem',
                backgroundColor: '#eb7ca8',
                color: 'white',
                cursor: 'pointer',
              }}
            >
              Save Draft
            </button>
          </div>
        </div>

        <p style={{ color: '#a3a3a3', fontSize: '1rem', marginTop: '1rem' }}>Drafts</p>
        <div
          style={{
            height: '33vh',
            overflow: 'scroll',
            display: 'flex',
            flexDirection: 'column',
            gap: '1rem',
          }}
          className="hide-scrollbar"
        >
          <div>
            <p className="text-gray-500 text-sm">No drafts yet</p>
          </div>
        </div>
      </div>
    </div>
  );
}
