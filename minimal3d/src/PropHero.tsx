// Drop a finished Blender prop (props/loops/<slug>.webm, VP9 with alpha) into any scene.
// The loop plays transparently over the scene, repeats seamlessly, and gets a slow camera push.
// Usage: <PropHero slug="vault" top={560} width={760} />   (slugs: props/catalog.md)
import React from 'react';
import {Img, Loop, OffthreadVideo, interpolate, staticFile, useCurrentFrame, useVideoConfig} from 'remotion';

export const PropHero: React.FC<{slug: string; top?: number; width?: number; still?: boolean; push?: number}> = ({slug, top = 520, width = 760, still = false, push = 0.06}) => {
  const fr = useCurrentFrame();
  const {durationInFrames, fps} = useVideoConfig();
  const s = 1 + interpolate(fr, [0, durationInFrames], [0, push]); // slow push-in
  const h = Math.round((width * 16) / 9);
  return (
    <div style={{position: 'absolute', top, left: (1080 - width) / 2, width, height: h, transform: `scale(${s})`, transformOrigin: '50% 60%'}}>
      {still ? (
        <Img src={staticFile(`props/stills/${slug}.png`)} style={{width, height: h}} />
      ) : (
        <Loop durationInFrames={Math.round(3.2 * fps)}>
          <OffthreadVideo src={staticFile(`props/loops/${slug}.webm`)} transparent muted style={{width, height: h}} />
        </Loop>
      )}
    </div>
  );
};
