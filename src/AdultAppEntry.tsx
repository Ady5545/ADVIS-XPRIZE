import React from 'react';
import { MotionConfig } from 'framer-motion';
import App from './App';
import { TrackingProvider } from './TrackingProvider';
import './index.css';
import './advis-theme.css';
import './AutonomousModelEngine/precision/bootstrap';
export default function AdultAppEntry(){
  return <MotionConfig reducedMotion="user"><TrackingProvider><App/></TrackingProvider></MotionConfig>;
}
