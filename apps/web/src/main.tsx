import { createRoot } from 'react-dom/client';
import './styles.css';
import './admin.css';
import './mvc/views/design-system.css';
import App from './App';
import './mvc/views/unified-workspaces.css';

createRoot(document.getElementById('root')!).render(<App />);
