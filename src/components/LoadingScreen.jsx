'use client';

export default function LoadingScreen({ message = 'Loading...' }) {
  return (
    <div
      style={{
        display: 'flex',
        justifyContent: 'center',
        alignItems: 'center',
        height: '100vh',
        flexDirection: 'column',
      }}
    >
      <div style={{ textAlign: 'center' }}>
        <h2 className="text-2xl font-light mb-4">{message}</h2>
        <div className="spinner"></div>
        <p className="text-gray-600 mt-4">Please wait...</p>
      </div>
    </div>
  );
}
