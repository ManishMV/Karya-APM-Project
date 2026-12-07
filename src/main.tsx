import { createRoot } from 'react-dom/client';
import './index.css';
import App from './App';

// No <StrictMode>: in development it runs every effect twice, which logged every event twice.
createRoot(document.getElementById('root')!).render(<App />);
