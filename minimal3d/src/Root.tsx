import React from 'react';
import {Composition, registerRoot} from 'remotion';
import {Lesson3, TOTAL} from './Lesson3';
import {News} from './News';
import {Minimal, MIN_TOTAL} from './Minimal';
import {Gallery} from './Gallery';
import {Board} from './ds/Board';
import {Clip, CLIP_TOTAL} from './ds/Clip';
import {PropTest} from './PropTest';
import {Short13, TOTAL13} from './episodes/e13/Short13';
const Root: React.FC = () => (
  <>
    <Composition id="Lesson3" component={Lesson3} durationInFrames={TOTAL} fps={30} width={1080} height={1920} />
    <Composition id="News" component={News as any} durationInFrames={600} fps={30} width={1080} height={1920} defaultProps={{scene: 'Hook', cap: '', hi: 0}} />
    <Composition id="Minimal" component={Minimal} durationInFrames={MIN_TOTAL} fps={30} width={1080} height={1920} />
    <Composition id="Gallery" component={Gallery as any} durationInFrames={1} fps={30} width={1080} height={1920} defaultProps={{scene: 'Chapter'}} />
    <Composition id="E13" component={Short13} durationInFrames={TOTAL13} fps={30} width={1080} height={1920} />
    <Composition id="DSBoard" component={Board as any} durationInFrames={1} fps={30} width={1920} height={1080} defaultProps={{style: 'A', beat: 'hook'}} />
    <Composition id="DSClip" component={Clip} durationInFrames={CLIP_TOTAL} fps={30} width={1920} height={1080} />
    <Composition id="PropTest" component={PropTest} durationInFrames={120} fps={30} width={1080} height={1920} />
  </>
);
registerRoot(Root);
