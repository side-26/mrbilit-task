import './assets/styles/globals.css';
import './assets/styles/fonts';
import './lib/env';
import { createRoot } from 'react-dom/client';
import { App } from './app';
createRoot(document.getElementById('root')!).render(<App />);
