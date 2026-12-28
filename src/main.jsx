import React from "react";
import ReactDOM from "react-dom/client";
import "./index.css";
import "./i18n";
import App from "./App";
import CookieConsent from './components/layout/CookieConsent';

const root = document.getElementById('root');
const app = <React.StrictMode><App /></React.StrictMode>;
if (root.hasChildNodes()) ReactDOM.hydrateRoot(root, app);
else ReactDOM.createRoot(root).render(app);
ReactDOM.createRoot(document.getElementById('consent-root')).render(<CookieConsent />);
