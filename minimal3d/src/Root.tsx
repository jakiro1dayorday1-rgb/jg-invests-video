import React from 'react';
import {Composition, registerRoot} from 'remotion';
import {Lesson3, TOTAL} from './Lesson3';
import {News} from './News';
import {Minimal, MIN_TOTAL} from './Minimal';
import {Gallery} from './Gallery';
import {PropTest} from './PropTest';
import {HookDemo13, HOOK_DEMO_LEN} from './hook/HookDemo13';
import {HookAA, HookBB, HookCC, HookA2A, HookB2A, MIN_HOOK_LEN} from './hook/MinimalHooks';
import {ShotDemo, SHOT_DEMO_LEN} from './hook/ScreenshotScene';
import {VwapDemo, VWAP_DEMO_LEN} from './hook/VwapScene';
import {TracedDemo, TRACED_DEMO_LEN} from './hook/TracedScene';
import {BhsOpen, BHS_OPEN_LEN} from './hook/BhsOpen';
import {BhsBoardMock, BHS_BOARD_LEN} from './hook/BhsBoard';
import {Short13, TOTAL13} from './episodes/e13/Short13';
const Root: React.FC = () => (
  <>
    <Composition id="Lesson3" component={Lesson3} durationInFrames={TOTAL} fps={30} width={1080} height={1920} />
    <Composition id="News" component={News as any} durationInFrames={600} fps={30} width={1080} height={1920} defaultProps={{scene: 'Hook', cap: '', hi: 0}} />
    <Composition id="Minimal" component={Minimal} durationInFrames={MIN_TOTAL} fps={30} width={1080} height={1920} />
    <Composition id="Gallery" component={Gallery as any} durationInFrames={1} fps={30} width={1080} height={1920} defaultProps={{scene: 'Chapter'}} />
    <Composition id="E13" component={Short13} durationInFrames={TOTAL13} fps={30} width={1080} height={1920} />
    <Composition id="PropTest" component={PropTest} durationInFrames={120} fps={30} width={1080} height={1920} />
    <Composition id="HookDemo13" component={HookDemo13} durationInFrames={HOOK_DEMO_LEN} fps={30} width={1080} height={1920} />
    <Composition id="HookA" component={HookAA} durationInFrames={MIN_HOOK_LEN} fps={30} width={1080} height={1920} />
    <Composition id="HookB" component={HookBB} durationInFrames={MIN_HOOK_LEN} fps={30} width={1080} height={1920} />
    <Composition id="HookC" component={HookCC} durationInFrames={MIN_HOOK_LEN} fps={30} width={1080} height={1920} />
    <Composition id="BhsBoardMock" component={BhsBoardMock} durationInFrames={BHS_BOARD_LEN} fps={30} width={1080} height={1920} />
    <Composition id="BhsOpen" component={BhsOpen} durationInFrames={BHS_OPEN_LEN} fps={30} width={1080} height={1920} />
    <Composition id="TracedDemo" component={TracedDemo} durationInFrames={TRACED_DEMO_LEN} fps={30} width={1080} height={1920} />
    <Composition id="VwapDemo" component={VwapDemo} durationInFrames={VWAP_DEMO_LEN} fps={30} width={1080} height={1920} />
    <Composition id="HookA2" component={HookA2A} durationInFrames={MIN_HOOK_LEN} fps={30} width={1080} height={1920} />
    <Composition id="HookB2" component={HookB2A} durationInFrames={MIN_HOOK_LEN} fps={30} width={1080} height={1920} />
    <Composition id="ShotDemo" component={ShotDemo} durationInFrames={SHOT_DEMO_LEN} fps={30} width={1080} height={1920} />
  </>
);
registerRoot(Root);
