import React from 'react';
import {createRoot} from 'react-dom/client';
import Home from './Home';
import './reservation.css';
createRoot(document.getElementById('reservation-root')!).render(<Home/>);
