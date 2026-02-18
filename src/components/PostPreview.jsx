'use client';

import HighlightOffIcon from '@mui/icons-material/HighlightOff';

export default function PostPreview({ content }) {
  return (
    <div
      style={{
        width: '100%',
        display: 'flex',
        flexDirection: 'column',
        backgroundColor: 'white',
        height: '100%',
      }}
    >
      <header
        style={{
          display: 'flex',
          justifyContent: 'space-between',
          padding: '10px',
        }}
      >
        <div style={{ width: '60%', display: 'flex', alignItems: 'center', gap: '10px' }}>
          <div
            style={{
              width: '40px',
              height: '40px',
              borderRadius: '50%',
              backgroundColor: '#e0e0e0',
            }}
          />
          <span style={{ display: 'flex', flexDirection: 'column' }}>
            <h3 style={{ margin: 0, fontSize: '14px', fontWeight: '600' }}>User Name</h3>
            <p style={{ margin: 0, fontSize: '12px', color: '#666' }}>
              <i>Preview</i>
            </p>
          </span>
        </div>
        <div>
          <button style={{ border: 'none', background: 'transparent', cursor: 'pointer' }}>
            <HighlightOffIcon fontSize="large" />
          </button>
        </div>
      </header>

      <main
        style={{
          padding: '1rem',
          backgroundColor: 'rgb(252, 249, 249)',
          minHeight: '30vh',
          flex: 1,
          overflow: 'auto',
        }}
      >
        <p
          style={{
            fontFamily:
              '-apple-system, system-ui, BlinkMacSystemFont, Segoe UI, Roboto, Helvetica Neue, Arial, sans-serif',
            fontSize: '14px',
            lineHeight: '1.5',
            whiteSpace: 'pre-wrap',
          }}
        >
          {content || 'Your post preview will appear here...'}
        </p>
      </main>

      <footer
        style={{
          borderTop: '1px solid rgb(222, 222, 222)',
          width: '100%',
          display: 'flex',
          justifyContent: 'flex-end',
          padding: '0.5rem',
        }}
      >
        <div
          style={{
            padding: '8px 16px',
            fontSize: 'medium',
            backgroundColor: '#71b7fb',
            borderRadius: '2rem',
            textAlign: 'center',
            color: 'white',
            cursor: 'pointer',
          }}
        >
          Post
        </div>
      </footer>
    </div>
  );
}
