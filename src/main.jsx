import { createRoot } from 'react-dom/client';
import App from './App.jsx';
import './styles.css';

window.addEventListener('hashchange', () => location.reload());
createRoot(document.getElementById('root')).render(<App />);
