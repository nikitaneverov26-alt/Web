import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { Provider } from 'react-redux';
import { BrowserRouter } from 'react-router';
import { store } from './app/store';
import { ThemeProvider } from './theme/ThemeContext';
import App from './App';
import '../styles/tokens.css';
import '../styles/base.css';

const root = document.getElementById('root');
if (!root) throw new Error('В HTML отсутствует корневой элемент приложения.');

createRoot(root).render(
  <StrictMode>
    <Provider store={store}>
      <ThemeProvider>
        <BrowserRouter><App/></BrowserRouter>
      </ThemeProvider>
    </Provider>
  </StrictMode>,
);
