import React from 'react';
import { createRoot } from 'react-dom/client';
import { BrowserRouter } from 'react-router';
import { TodoProvider } from './state/TodoContext.jsx';
import { ThemeProvider } from './theme/ThemeContext.jsx';
import App from './App.jsx';
import './styles/tokens.css';
import './styles/base.css';
createRoot(document.getElementById('root')).render(<React.StrictMode><ThemeProvider><TodoProvider><BrowserRouter><App /></BrowserRouter></TodoProvider></ThemeProvider></React.StrictMode>);
