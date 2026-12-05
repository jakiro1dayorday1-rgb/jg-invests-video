import React from 'react';
import {AbsoluteFill} from 'remotion';
import {PropHero} from './PropHero';
export const PropTest: React.FC = () => (
  <AbsoluteFill style={{background: 'radial-gradient(ellipse 1100px 900px at 50% 8%, #2a2a2a, #080808 70%)'}}>
    <PropHero slug="vault" top={330} width={760} />
  </AbsoluteFill>
);
