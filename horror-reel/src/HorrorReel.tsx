import React from 'react';
import {
  AbsoluteFill,
  Audio,
  Sequence,
  interpolate,
  staticFile,
  useCurrentFrame,
} from 'remotion';

const FONT = "'Noto Sans Devanagari', sans-serif";

// Deterministic pseudo-random value in [0, 1) from a seed
const rand = (seed: number): number => {
  const x = Math.sin(seed * 127.1 + 311.7) * 43758.5453;
  return x - Math.floor(x);
};

// ---------------------------------------------------------------- overlays
const FilmGrain: React.FC<{opacity?: number}> = ({opacity = 0.09}) => {
  const frame = useCurrentFrame();
  const seed = frame % 60;
  return (
    <svg
      style={{
        position: 'absolute',
        inset: 0,
        width: '100%',
        height: '100%',
        opacity,
        mixBlendMode: 'screen',
      }}
    >
      <filter id="grain">
        <feTurbulence
          type="fractalNoise"
          baseFrequency="0.85"
          numOctaves={2}
          seed={seed}
          stitchTiles="stitch"
        />
        <feColorMatrix type="saturate" values="0" />
      </filter>
      <rect width="100%" height="100%" filter="url(#grain)" />
    </svg>
  );
};

const StaticBurst: React.FC<{opacity?: number}> = ({opacity = 0.55}) => {
  const frame = useCurrentFrame();
  const seed = (frame * 31 + 7) % 100;
  return (
    <svg
      style={{
        position: 'absolute',
        inset: 0,
        width: '100%',
        height: '100%',
        opacity,
      }}
    >
      <filter id="burst">
        <feTurbulence
          type="fractalNoise"
          baseFrequency="0.55"
          numOctaves={3}
          seed={seed}
          stitchTiles="stitch"
        />
        <feColorMatrix type="saturate" values="0" />
      </filter>
      <rect width="100%" height="100%" filter="url(#burst)" />
    </svg>
  );
};

const Vignette: React.FC<{intensity?: number}> = ({intensity = 0.92}) => (
  <div
    style={{
      position: 'absolute',
      inset: 0,
      background: `radial-gradient(ellipse at center, rgba(0,0,0,0) 22%, rgba(0,0,0,${intensity}) 100%)`,
      pointerEvents: 'none',
    }}
  />
);

const RedVignette: React.FC<{opacity: number}> = ({opacity}) => (
  <div
    style={{
      position: 'absolute',
      inset: 0,
      background:
        'radial-gradient(ellipse at center, rgba(40,0,0,0) 25%, rgba(90,0,0,0.95) 100%)',
      opacity,
      pointerEvents: 'none',
    }}
  />
);

const Fog: React.FC = () => {
  const frame = useCurrentFrame();
  const x = Math.sin(frame * 0.008) * 140;
  const y = Math.cos(frame * 0.006) * 40;
  return (
    <div
      style={{
        position: 'absolute',
        left: -300,
        right: -300,
        bottom: -150,
        height: 800,
        background:
          'radial-gradient(ellipse at center, rgba(140,140,140,0.16) 0%, rgba(140,140,140,0) 70%)',
        transform: `translate(${x}px, ${y}px)`,
        filter: 'blur(35px)',
        pointerEvents: 'none',
      }}
    />
  );
};

// ---------------------------------------------------------------- text fx
const GlitchText: React.FC<{
  text: string;
  fontSize: number;
  color?: string;
  glitchAmount?: number;
  fontWeight?: number;
  seedBase?: number;
}> = ({
  text,
  fontSize,
  color = '#EDEDED',
  glitchAmount = 0.5,
  fontWeight = 900,
  seedBase = 0,
}) => {
  const frame = useCurrentFrame();
  const glitching = rand(frame * 1.7 + seedBase) < glitchAmount;
  const dx = glitching ? (rand(frame * 3.1 + seedBase) - 0.5) * 26 : 0;
  const dy = glitching ? (rand(frame * 5.3 + seedBase) - 0.5) * 10 : 0;
  const showSlice = glitching && rand(frame * 7.9 + seedBase) > 0.55;
  const sliceTop = showSlice ? rand(frame * 11 + seedBase) * 55 : 0;
  const sliceShift = showSlice ? (rand(frame * 17 + seedBase) - 0.5) * 46 : 0;
  const flicker = rand(frame * 13.7 + seedBase) > 0.94 ? 0.3 : 1;

  const base: React.CSSProperties = {
    fontFamily: FONT,
    fontWeight,
    fontSize,
    lineHeight: 1.2,
    textAlign: 'center',
    whiteSpace: 'pre-line',
  };

  return (
    <div style={{position: 'relative', opacity: flicker}}>
      <div
        style={{
          ...base,
          position: 'absolute',
          inset: 0,
          color: '#FF1E1E',
          transform: `translate(${dx}px, ${dy}px)`,
          opacity: glitching ? 0.85 : 0,
        }}
      >
        {text}
      </div>
      <div
        style={{
          ...base,
          position: 'absolute',
          inset: 0,
          color: '#00E5FF',
          transform: `translate(${-dx}px, ${-dy}px)`,
          opacity: glitching ? 0.65 : 0,
        }}
      >
        {text}
      </div>
      {showSlice ? (
        <div
          style={{
            ...base,
            position: 'absolute',
            inset: 0,
            color,
            clipPath: `inset(${sliceTop}% 0 ${100 - sliceTop - 9}% 0)`,
            transform: `translateX(${sliceShift}px)`,
          }}
        >
          {text}
        </div>
      ) : null}
      <div
        style={{
          ...base,
          position: 'relative',
          color,
          textShadow: `0 0 34px ${color}55, 0 0 90px ${color}2e`,
        }}
      >
        {text}
      </div>
    </div>
  );
};

const FlickerText: React.FC<{
  text: string;
  fontSize: number;
  color: string;
  fontWeight?: number;
  seedBase?: number;
}> = ({text, fontSize, color, fontWeight = 500, seedBase = 0}) => {
  const frame = useCurrentFrame();
  const r = rand(frame * 3.3 + seedBase);
  const opacity = r > 0.93 ? 0.15 : r > 0.86 ? 0.55 : 1;
  return (
    <div
      style={{
        fontFamily: FONT,
        fontWeight,
        fontSize,
        color,
        opacity,
        textAlign: 'center',
        lineHeight: 1.3,
      }}
    >
      {text}
    </div>
  );
};

// ---------------------------------------------------------------- eyes
const Eye: React.FC<{size: number}> = ({size}) => (
  <div
    style={{
      width: size,
      height: size * 0.62,
      borderRadius: '50%',
      background:
        'radial-gradient(ellipse at center, #200000 0%, #450000 40%, #100000 75%, rgba(0,0,0,0) 100%)',
      boxShadow:
        '0 0 46px 12px rgba(255,30,30,0.32), inset 0 0 24px rgba(0,0,0,0.95)',
      position: 'relative',
    }}
  >
    <div
      style={{
        position: 'absolute',
        left: '50%',
        top: '50%',
        width: size * 0.36,
        height: size * 0.36,
        transform: 'translate(-50%, -50%)',
        borderRadius: '50%',
        background:
          'radial-gradient(circle, #FFD23F 0%, #FF6B00 45%, #8B0000 100%)',
        boxShadow: '0 0 28px 7px rgba(255,120,0,0.85)',
      }}
    />
    <div
      style={{
        position: 'absolute',
        left: '50%',
        top: '50%',
        width: size * 0.17,
        height: size * 0.17,
        transform: 'translate(-50%, -50%)',
        borderRadius: '50%',
        background: '#000000',
      }}
    />
  </div>
);

const EyesPair: React.FC<{from: number}> = ({from}) => {
  const frame = useCurrentFrame();
  const local = frame - from;
  const opacity = interpolate(local, [0, 40], [0, 1], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });
  let blinkScale = 1;
  if (local > 55 && local < 62) {
    blinkScale = interpolate(local, [55, 58.5, 62], [1, 0.06, 1]);
  } else if (local > 115 && local < 122) {
    blinkScale = interpolate(local, [115, 118.5, 122], [1, 0.06, 1]);
  }
  return (
    <div
      style={{
        display: 'flex',
        gap: 96,
        opacity,
        transform: `scaleY(${blinkScale})`,
        transformOrigin: 'center',
      }}
    >
      <Eye size={132} />
      <Eye size={132} />
    </div>
  );
};

// ---------------------------------------------------------------- scenes
const Scene1: React.FC = () => {
  const frame = useCurrentFrame();
  const smallOpacity = interpolate(frame, [8, 35], [0, 1], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });
  const bigOpacity = interpolate(frame, [42, 50], [0, 1], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });
  const zoom = interpolate(frame, [0, 90], [1, 1.07], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });
  return (
    <AbsoluteFill
      style={{
        justifyContent: 'center',
        alignItems: 'center',
        transform: `scale(${zoom})`,
      }}
    >
      <div style={{opacity: smallOpacity}}>
        <FlickerText text="क्या आपको..." fontSize={58} color="#9a9a9a" seedBase={1} />
      </div>
      <div style={{opacity: bigOpacity, marginTop: 36}}>
        <GlitchText
          text="डर लगता है?"
          fontSize={106}
          color="#FF2222"
          glitchAmount={0.45}
          seedBase={2}
        />
      </div>
    </AbsoluteFill>
  );
};

const Scene2: React.FC = () => {
  const frame = useCurrentFrame();
  const inOpacity = interpolate(frame, [0, 12], [0, 1], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });
  const outOpacity = interpolate(frame, [106, 120], [1, 0], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });
  // heartbeat pulse, ~72 bpm -> 25 frame period at 30fps
  const beatPhase = (frame % 25) / 25;
  const pulse = 1 + 0.055 * Math.exp(-beatPhase * 6);
  const sx = (rand(frame * 3.7) - 0.5) * 7;
  const sy = (rand(frame * 5.1) - 0.5) * 7;
  return (
    <AbsoluteFill
      style={{
        justifyContent: 'center',
        alignItems: 'center',
        opacity: inOpacity * outOpacity,
      }}
    >
      <RedVignette opacity={0.75} />
      <div
        style={{
          transform: `translate(${sx}px, ${sy}px) scale(${pulse})`,
          textAlign: 'center',
        }}
      >
        <GlitchText text="पीछे" fontSize={175} color="#D90429" glitchAmount={0.22} seedBase={3} />
        <GlitchText text="मत देखो" fontSize={175} color="#D90429" glitchAmount={0.22} seedBase={4} />
      </div>
    </AbsoluteFill>
  );
};

const Scene3: React.FC = () => {
  const frame = useCurrentFrame();
  const inOpacity = interpolate(frame, [0, 15], [0, 1], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });
  const outOpacity = interpolate(frame, [102, 120], [1, 0], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });
  const zoom = interpolate(frame, [0, 120], [1, 1.18], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });
  return (
    <AbsoluteFill
      style={{
        justifyContent: 'center',
        alignItems: 'center',
        opacity: inOpacity * outOpacity,
      }}
    >
      <div style={{transform: `scale(${zoom})`, textAlign: 'center'}}>
        <GlitchText text="वो तुम्हारे" fontSize={118} color="#EDEDED" glitchAmount={0.6} seedBase={5} />
        <GlitchText text="साथ है" fontSize={150} color="#EDEDED" glitchAmount={0.6} seedBase={6} />
      </div>
    </AbsoluteFill>
  );
};

const Scene4: React.FC = () => {
  const frame = useCurrentFrame();
  const inOpacity = interpolate(frame, [0, 20], [0, 1], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });
  const outOpacity = interpolate(frame, [100, 120], [1, 0], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });
  const textOpacity = interpolate(frame, [35, 75], [0, 1], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });
  return (
    <AbsoluteFill
      style={{
        justifyContent: 'center',
        alignItems: 'center',
        opacity: inOpacity * outOpacity,
      }}
    >
      <div style={{marginTop: -300}}>
        <EyesPair from={5} />
      </div>
      <div style={{opacity: textOpacity, marginTop: 150}}>
        <GlitchText
          text="वो देख रही है..."
          fontSize={82}
          color="#CFCFCF"
          glitchAmount={0.14}
          fontWeight={700}
          seedBase={7}
        />
      </div>
    </AbsoluteFill>
  );
};

const Scene5: React.FC = () => {
  const frame = useCurrentFrame();
  const inOpacity = interpolate(frame, [0, 4], [0, 1], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });
  const outOpacity = interpolate(frame, [78, 90], [1, 0], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });
  const flash = rand(frame * 9.3) > 0.5 ? 0.22 : 0;
  const sx = (rand(frame * 13.1) - 0.5) * 32;
  const sy = (rand(frame * 15.7) - 0.5) * 22;
  const pulse = 1 + 0.07 * Math.sin(frame * 0.9);
  return (
    <AbsoluteFill
      style={{
        justifyContent: 'center',
        alignItems: 'center',
        opacity: inOpacity * outOpacity,
      }}
    >
      <div style={{position: 'absolute', inset: 0, background: '#8B0000', opacity: flash}} />
      <div style={{transform: `translate(${sx}px, ${sy}px) scale(${pulse})`}}>
        <GlitchText text="भागो!" fontSize={265} color="#FF1E1E" glitchAmount={0.9} seedBase={8} />
      </div>
    </AbsoluteFill>
  );
};

const Scene6: React.FC = () => {
  const frame = useCurrentFrame();
  const opacity = interpolate(frame, [10, 30, 45, 60], [0, 1, 1, 0], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });
  return (
    <AbsoluteFill style={{justifyContent: 'center', alignItems: 'center'}}>
      <div style={{opacity}}>
        <FlickerText text="वो अभी भी वहीं है..." fontSize={46} color="#7a7a7a" seedBase={9} />
      </div>
    </AbsoluteFill>
  );
};

// ---------------------------------------------------------------- main
export const HorrorReel: React.FC = () => {
  return (
    <AbsoluteFill style={{backgroundColor: '#000000', fontFamily: FONT}}>
      <Sequence from={0} durationInFrames={90}>
        <Scene1 />
      </Sequence>
      <Sequence from={90} durationInFrames={120}>
        <Scene2 />
      </Sequence>
      <Sequence from={210} durationInFrames={120}>
        <Scene3 />
      </Sequence>
      <Sequence from={330} durationInFrames={120}>
        <Scene4 />
      </Sequence>
      <Sequence from={450} durationInFrames={90}>
        <Scene5 />
      </Sequence>
      <Sequence from={540} durationInFrames={60}>
        <Scene6 />
      </Sequence>

      {/* static bursts on the cuts */}
      <Sequence from={87} durationInFrames={5}>
        <StaticBurst opacity={0.55} />
      </Sequence>
      <Sequence from={207} durationInFrames={5}>
        <StaticBurst opacity={0.55} />
      </Sequence>
      <Sequence from={327} durationInFrames={5}>
        <StaticBurst opacity={0.55} />
      </Sequence>
      <Sequence from={447} durationInFrames={5}>
        <StaticBurst opacity={0.75} />
      </Sequence>
      <Sequence from={537} durationInFrames={5}>
        <StaticBurst opacity={0.75} />
      </Sequence>

      <Fog />
      <Vignette intensity={0.92} />
      <FilmGrain opacity={0.09} />

      {/* audio */}
      <Audio
        src={staticFile('audio/ambience.wav')}
        volume={(f) =>
          interpolate(f, [0, 20, 585, 600], [0, 0.72, 0.72, 0], {
            extrapolateLeft: 'clamp',
            extrapolateRight: 'clamp',
          })
        }
      />
      <Sequence from={4} durationInFrames={85}>
        <Audio src={staticFile('audio/voice1.mp3')} volume={1.3} />
      </Sequence>
      <Sequence from={94} durationInFrames={115}>
        <Audio src={staticFile('audio/voice2.mp3')} volume={1.3} />
      </Sequence>
      <Sequence from={214} durationInFrames={115}>
        <Audio src={staticFile('audio/voice3.mp3')} volume={1.3} />
      </Sequence>
      <Sequence from={338} durationInFrames={110}>
        <Audio src={staticFile('audio/voice4.mp3')} volume={1.3} />
      </Sequence>
      <Sequence from={454} durationInFrames={85}>
        <Audio src={staticFile('audio/voice5.mp3')} volume={1.3} />
      </Sequence>
      <Sequence from={544} durationInFrames={55}>
        <Audio src={staticFile('audio/voice6.mp3')} volume={1.3} />
      </Sequence>
    </AbsoluteFill>
  );
};
