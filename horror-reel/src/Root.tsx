import React from 'react';
import {Composition, staticFile} from 'remotion';
import {loadFont} from '@remotion/fonts';
import {HorrorReel} from './HorrorReel';

export const RemotionRoot: React.FC = () => {
  // Load the Devanagari webfonts before the first frame is rendered so the
  // text never falls back to a system font (none are installed here).
  loadFont({
    family: 'Noto Sans Devanagari',
    url: staticFile('fonts/noto-500.woff2'),
    weight: '500',
    format: 'woff2',
  });
  loadFont({
    family: 'Noto Sans Devanagari',
    url: staticFile('fonts/noto-700.woff2'),
    weight: '700',
    format: 'woff2',
  });
  loadFont({
    family: 'Noto Sans Devanagari',
    url: staticFile('fonts/noto-900.woff2'),
    weight: '900',
    format: 'woff2',
  });

  return (
    <Composition
      id="HorrorReel"
      component={HorrorReel}
      durationInFrames={600}
      fps={30}
      width={1080}
      height={1920}
      defaultProps={{}}
    />
  );
};
