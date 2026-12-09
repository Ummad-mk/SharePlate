import { Routes, Route, Navigate } from 'react-router-dom';
import ToastContainer from './components/ToastContainer.jsx';

function Placeholder({ title }) {
  return (
    <main className="container" style={{ padding: '4rem 1rem' }}>
      <h1>{title}</h1>
      <p>SharePlate React migration in progress.</p>
    </main>
  );
}

export default function App() {
  return (
    <>
      <Routes>
        <Route path="/" element={<Placeholder title="SharePlate Home" />} />
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
      <ToastContainer />
    </>
  );
}
