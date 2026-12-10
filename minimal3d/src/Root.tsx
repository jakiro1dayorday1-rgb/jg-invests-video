import React from 'react';
import {Composition, registerRoot} from 'remotion';
import {Lesson3, TOTAL} from './Lesson3';
import {News} from './News';
import {Minimal, MIN_TOTAL} from './Minimal';
import {Gallery} from './Gallery';
import {PropTest} from './PropTest';
import {Short13, TOTAL13} from './episodes/e13/Short13';
import {Lesson4, TOTAL6} from './episodes/e6/Lesson4';
const Root: React.FC = () => (
  <>
    <Composition id="Lesson3" component={Lesson3} durationInFrames={TOTAL} fps={30} width={1080} height={1920} />
    <Composition id="News" component={News as any} durationInFrames={600} fps={30} width={1080} height={1920} defaultProps={{scene: 'Hook', cap: '', hi: 0}} />
    <Composition id="Minimal" component={Minimal} durationInFrames={MIN_TOTAL} fps={30} width={1080} height={1920} />
    <Composition id="Gallery" component={Gallery as any} durationInFrames={1} fps={30} width={1080} height={1920} defaultProps={{scene: 'Chapter'}} />
    <Composition id="E13" component={Short13} durationInFrames={TOTAL13} fps={30} width={1080} height={1920} />
    <Composition id="E6" component={Lesson4} durationInFrames={TOTAL6} fps={30} width={1080} height={1920} />
    <Composition id="PropTest" component={PropTest} durationInFrames={120} fps={30} width={1080} height={1920} />
  </>
);
registerRoot(Root);
