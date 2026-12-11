import { GuideGender, PostureId } from '../data/namazGuideData';

interface NamazPostureSvgProps {
  posture: PostureId;
  gender: GuideGender;
  qiblaLabel: string;
}

export function NamazPostureSvg({
  posture,
  gender,
  qiblaLabel,
}: NamazPostureSvgProps) {
  const isFemale = gender === 'female';

  // Common floor line y = 216, prayer rug from x=28 to x=252
  // Qibla is toward the LEFT of the diagram (x = 40 -> 24) so side-profile postures face left cleanly
  return (
    <div className="relative flex w-full items-center justify-center">
      <svg
        viewBox="0 0 280 245"
        role="img"
        aria-label={posture}
        className="h-56 sm:h-64 w-full max-w-[320px] select-none"
      >
        <defs>
          <linearGradient id="seccadeGrad" x1="0%" y1="0%" x2="100%" y2="0%">
            <stop offset="0%" stopColor="var(--accent)" stopOpacity="0.22" />
            <stop offset="50%" stopColor="var(--gold)" stopOpacity="0.16" />
            <stop offset="100%" stopColor="var(--accent)" stopOpacity="0.22" />
          </linearGradient>
        </defs>

        {/* Subtle arch mihrab silhouette in background */}
        <path
          d="M 55 216 L 55 96 Q 55 34 140 26 Q 225 34 225 96 L 225 216"
          fill="none"
          stroke="var(--border-subtle)"
          strokeWidth="1.25"
          strokeDasharray="4 4"
        />

        {/* Qibla direction indicator at left */}
        <g transform="translate(22, 42)" className="text-accent-text">
          <path
            d="M 24 0 L 6 0 M 11 -4 L 6 0 L 11 4"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.8"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
          <rect
            x="-4"
            y="-14"
            width="12"
            height="10"
            rx="1.5"
            fill="currentColor"
            opacity="0.85"
          />
          <line
            x1="-4"
            y1="-10.5"
            x2="8"
            y2="-10.5"
            stroke="var(--gold)"
            strokeWidth="1.2"
          />
          <text
            x="2"
            y="14"
            fontSize="9"
            fontWeight="600"
            fill="currentColor"
            textAnchor="middle"
          >
            {qiblaLabel}
          </text>
        </g>

        {/* Prayer rug (Seccade) */}
        <rect
          x="36"
          y="214"
          width="208"
          height="9"
          rx="4.5"
          fill="url(#seccadeGrad)"
          stroke="var(--accent)"
          strokeOpacity="0.45"
          strokeWidth="1"
        />
        {/* Sajdah focal target dot on rug */}
        <circle
          cx="82"
          cy="214"
          r="3.2"
          fill="var(--gold)"
          opacity={posture === 'secde' ? 0.95 : 0.4}
        />

        {/* Posture Illustration (Side Profile facing Qibla Left, except front-facing Selam) */}
        <g
          className="transition-transform duration-300"
          strokeLinecap="round"
          strokeLinejoin="round"
        >
          {(posture === 'niyet' || posture === 'kavme') && (
            <StandingPosture
              isFemale={isFemale}
              variant="arms_down"
              showEyesTarget={false}
            />
          )}

          {(posture === 'tekbir' || posture === 'kunut') && (
            <StandingPosture
              isFemale={isFemale}
              variant="tekbir"
              showEyesTarget={false}
            />
          )}

          {(posture === 'kiyam' || posture === 'cenaze_kiyam') && (
            <StandingPosture
              isFemale={isFemale}
              variant="folded"
              showEyesTarget={true}
            />
          )}

          {posture === 'ruku' && <RukuPosture isFemale={isFemale} />}

          {posture === 'secde' && <SecdePosture isFemale={isFemale} />}

          {(posture === 'celse' || posture === 'oturus') && (
            <SittingPosture
              isFemale={isFemale}
              showShahadaFinger={posture === 'oturus'}
            />
          )}

          {(posture === 'selam_sag' || posture === 'selam_sol') && (
            <SelamPosture
              isFemale={isFemale}
              direction={posture === 'selam_sag' ? 'right' : 'left'}
            />
          )}
        </g>
      </svg>
    </div>
  );
}

function StandingPosture({
  isFemale,
  variant,
  showEyesTarget,
}: {
  isFemale: boolean;
  variant: 'arms_down' | 'tekbir' | 'folded';
  showEyesTarget: boolean;
}) {
  const cx = 172;
  return (
    <g>
      {/* Sightline to Sajdah spot */}
      {showEyesTarget && (
        <line
          x1={cx - 12}
          y1="56"
          x2="82"
          y2="212"
          stroke="var(--gold)"
          strokeWidth="1"
          strokeDasharray="3 4"
          opacity="0.55"
        />
      )}

      {/* Legs & Feet */}
      <path
        d={`M ${cx - 4} 140 L ${cx - 6} 211 L ${cx - 18} 212`}
        fill="none"
        stroke="var(--ink)"
        strokeWidth="7.5"
      />
      {!isFemale && (
        <path
          d={`M ${cx + 5} 140 L ${cx + 6} 211 L ${cx - 5} 212`}
          fill="none"
          stroke="var(--ink-secondary)"
          strokeWidth="7"
          opacity="0.7"
        />
      )}

      {/* Modest robe / torso */}
      {isFemale ? (
        <path
          d={`M ${cx - 12} 78 L ${cx + 12} 78 L ${cx + 18} 206 L ${cx - 16} 206 Z`}
          fill="var(--accent)"
          fillOpacity="0.18"
          stroke="var(--ink)"
          strokeWidth="2.4"
        />
      ) : (
        <path
          d={`M ${cx - 11} 78 L ${cx + 11} 78 L ${cx + 13} 148 L ${cx - 13} 148 Z`}
          fill="var(--accent)"
          fillOpacity="0.18"
          stroke="var(--ink)"
          strokeWidth="2.4"
        />
      )}

      {/* Head & Hijab / Takke */}
      <circle
        cx={cx - 1}
        cy="57"
        r="14"
        fill="var(--surface-alt)"
        stroke="var(--ink)"
        strokeWidth="2.4"
      />
      {isFemale ? (
        /* Hijab drape around head & shoulders */
        <path
          d={`M ${cx - 14} 55 Q ${cx - 4} 38 ${cx + 14} 52 Q ${cx + 18} 76 ${cx + 14} 102 L ${cx - 6} 94 Q ${cx - 12} 78 ${cx - 14} 55 Z`}
          fill="var(--accent)"
          fillOpacity="0.28"
          stroke="var(--accent)"
          strokeWidth="1.8"
        />
      ) : (
        /* Prayer cap (Takke) */
        <path
          d={`M ${cx - 13} 50 Q ${cx - 1} 37 ${cx + 11} 50 Z`}
          fill="var(--accent)"
          fillOpacity="0.35"
          stroke="var(--accent)"
          strokeWidth="1.6"
        />
      )}

      {/* Arms according to variant */}
      {variant === 'arms_down' && (
        <path
          d={`M ${cx + 1} 86 L ${cx - 1} 136`}
          fill="none"
          stroke="var(--ink)"
          strokeWidth="6"
        />
      )}

      {variant === 'tekbir' && (
        <g>
          {/* Hands raised: ear level for male, shoulder level for female */}
          <path
            d={
              isFemale
                ? `M ${cx} 86 L ${cx - 16} 98 L ${cx - 22} 76`
                : `M ${cx} 86 L ${cx - 16} 92 L ${cx - 18} 58`
            }
            fill="none"
            stroke="var(--ink)"
            strokeWidth="5.5"
          />
          {/* Highlight ring at palm */}
          <circle
            cx={isFemale ? cx - 22 : cx - 18}
            cy={isFemale ? 74 : 56}
            r="6.5"
            fill="var(--gold)"
            fillOpacity="0.35"
            stroke="var(--gold)"
            strokeWidth="1.6"
          />
        </g>
      )}

      {variant === 'folded' && (
        <g>
          {/* Male folds below navel (y ~ 124), Female folds on chest (y ~ 98) */}
          <path
            d={
              isFemale
                ? `M ${cx + 2} 84 L ${cx - 12} 102 L ${cx - 20} 97`
                : `M ${cx + 2} 84 L ${cx - 6} 122 L ${cx - 20} 122`
            }
            fill="none"
            stroke="var(--ink)"
            strokeWidth="5.5"
          />
          <circle
            cx={isFemale ? cx - 20 : cx - 20}
            cy={isFemale ? 97 : 122}
            r="5.5"
            fill="var(--accent)"
            fillOpacity="0.35"
            stroke="var(--accent)"
            strokeWidth="1.6"
          />
        </g>
      )}
    </g>
  );
}

function RukuPosture({ isFemale }: { isFemale: boolean }) {
  const hipX = 176;
  const hipY = isFemale ? 128 : 132;
  const shoulderX = isFemale ? 132 : 114;
  const shoulderY = isFemale ? 100 : 128;

  return (
    <g>
      {/* Legs */}
      <path
        d={`M ${hipX} ${hipY} L ${hipX - 2} 211 L ${hipX - 15} 212`}
        fill="none"
        stroke="var(--ink)"
        strokeWidth="7.5"
      />
      {/* Torso (90 deg flat for male, slightly raised ~45 deg for female) */}
      <path
        d={`M ${hipX} ${hipY} L ${shoulderX} ${shoulderY}`}
        fill="none"
        stroke="var(--ink)"
        strokeWidth="14"
      />
      {/* Back flatness indicator for male */}
      {!isFemale && (
        <line
          x1={shoulderX - 8}
          y1={shoulderY - 12}
          x2={hipX + 4}
          y2={hipY - 12}
          stroke="var(--gold)"
          strokeWidth="1.4"
          strokeDasharray="3 3"
        />
      )}
      {/* Head */}
      <circle
        cx={shoulderX - 16}
        cy={shoulderY + (isFemale ? -4 : 2)}
        r="13"
        fill="var(--surface-alt)"
        stroke="var(--ink)"
        strokeWidth="2.4"
      />
      {isFemale && (
        <path
          d={`M ${shoulderX - 28} ${shoulderY - 8} Q ${shoulderX - 12} ${shoulderY - 22} ${shoulderX + 4} ${shoulderY - 4} L ${shoulderX + 12} ${shoulderY + 8} L ${shoulderX - 14} ${shoulderY + 10} Z`}
          fill="var(--accent)"
          fillOpacity="0.28"
          stroke="var(--accent)"
          strokeWidth="1.6"
        />
      )}
      {/* Arms reaching knees */}
      <path
        d={`M ${shoulderX + 2} ${shoulderY + 4} L ${hipX - 10} 168`}
        fill="none"
        stroke="var(--ink)"
        strokeWidth="5.5"
      />
      <circle
        cx={hipX - 10}
        cy="170"
        r="5.5"
        fill="var(--accent)"
        fillOpacity="0.35"
        stroke="var(--accent)"
        strokeWidth="1.6"
      />
    </g>
  );
}

function SecdePosture({ isFemale }: { isFemale: boolean }) {
  return (
    <g>
      {/* Foot & Knee base */}
      <path
        d={
          isFemale
            ? 'M 206 212 L 194 211 L 160 211'
            : 'M 206 212 L 194 211 L 194 196 L 154 211'
        }
        fill="none"
        stroke="var(--ink)"
        strokeWidth="7"
      />
      {/* Thighs & Back arching to forehead */}
      {isFemale ? (
        /* Female compact posture: thighs closer to abdomen, forearms resting low */
        <path
          d="M 162 208 Q 144 166 108 186 L 94 205"
          fill="none"
          stroke="var(--ink)"
          strokeWidth="13"
        />
      ) : (
        /* Male posture: thighs upright, abdomen separated from thighs */
        <path
          d="M 156 208 L 150 156 Q 124 152 96 196"
          fill="none"
          stroke="var(--ink)"
          strokeWidth="13"
        />
      )}
      {/* Head touching floor at Sajdah mark */}
      <circle
        cx="84"
        cy="201"
        r="12"
        fill="var(--surface-alt)"
        stroke="var(--ink)"
        strokeWidth="2.4"
      />
      {isFemale && (
        <path
          d="M 74 196 Q 90 182 114 190 L 124 206 L 86 208 Z"
          fill="var(--accent)"
          fillOpacity="0.24"
          stroke="var(--accent)"
          strokeWidth="1.6"
        />
      )}
      {/* Arm & Elbow */}
      <path
        d={
          isFemale
            ? 'M 114 194 L 116 211 L 96 211'
            : 'M 112 178 L 122 195 L 100 211'
        }
        fill="none"
        stroke="var(--ink)"
        strokeWidth="5"
      />
      {/* Highlight forehead + nose + hands contact */}
      <circle
        cx="80"
        cy="212"
        r="4"
        fill="var(--gold)"
        stroke="var(--gold)"
        strokeWidth="1.2"
      />
    </g>
  );
}

function SittingPosture({
  isFemale,
  showShahadaFinger,
}: {
  isFemale: boolean;
  showShahadaFinger: boolean;
}) {
  return (
    <g>
      {/* Folded legs on rug */}
      <path
        d={
          isFemale
            ? 'M 192 211 L 164 211 L 134 206'
            : 'M 196 195 L 194 211 L 154 211 L 124 202'
        }
        fill="none"
        stroke="var(--ink)"
        strokeWidth="7.5"
      />
      {/* Torso */}
      {isFemale ? (
        <path
          d="M 156 126 L 176 126 L 182 208 L 146 208 Z"
          fill="var(--accent)"
          fillOpacity="0.18"
          stroke="var(--ink)"
          strokeWidth="2.4"
        />
      ) : (
        <path
          d="M 156 126 L 178 126 L 182 198 L 152 198 Z"
          fill="var(--accent)"
          fillOpacity="0.18"
          stroke="var(--ink)"
          strokeWidth="2.4"
        />
      )}
      {/* Head */}
      <circle
        cx="166"
        cy="104"
        r="14"
        fill="var(--surface-alt)"
        stroke="var(--ink)"
        strokeWidth="2.4"
      />
      {isFemale ? (
        <path
          d="M 153 102 Q 164 84 182 100 Q 186 124 180 148 L 160 140 Q 154 122 153 102 Z"
          fill="var(--accent)"
          fillOpacity="0.28"
          stroke="var(--accent)"
          strokeWidth="1.8"
        />
      ) : (
        <path
          d="M 154 97 Q 166 85 178 97 Z"
          fill="var(--accent)"
          fillOpacity="0.35"
          stroke="var(--accent)"
          strokeWidth="1.6"
        />
      )}
      {/* Arm resting on thigh */}
      <path
        d="M 164 138 L 152 174 L 128 192"
        fill="none"
        stroke="var(--ink)"
        strokeWidth="5.5"
      />
      {/* Shahada raised index finger cue */}
      {showShahadaFinger && (
        <g>
          <path
            d="M 128 192 L 116 184"
            fill="none"
            stroke="var(--gold)"
            strokeWidth="2.8"
          />
          <circle
            cx="116"
            cy="184"
            r="5"
            fill="var(--gold)"
            fillOpacity="0.32"
            stroke="var(--gold)"
            strokeWidth="1.4"
          />
        </g>
      )}
    </g>
  );
}

function SelamPosture({
  isFemale,
  direction,
}: {
  isFemale: boolean;
  direction: 'right' | 'left';
}) {
  // Front-facing sitting posture with head turning arrow
  const cx = 140;
  const turnSign = direction === 'right' ? 1 : -1;

  return (
    <g>
      {/* Folded knees */}
      <path
        d={`M ${cx - 32} 210 Q ${cx} 202 ${cx + 32} 210`}
        fill="none"
        stroke="var(--ink)"
        strokeWidth="8"
      />
      {/* Shoulders & Torso */}
      <path
        d={`M ${cx - 24} 130 Q ${cx} 122 ${cx + 24} 130 L ${cx + 28} 206 L ${cx - 28} 206 Z`}
        fill="var(--accent)"
        fillOpacity="0.18"
        stroke="var(--ink)"
        strokeWidth="2.4"
      />
      {/* Head turned slightly toward shoulder */}
      <circle
        cx={cx + turnSign * 6}
        cy="104"
        r="15"
        fill="var(--surface-alt)"
        stroke="var(--ink)"
        strokeWidth="2.4"
      />
      {isFemale ? (
        <path
          d={`M ${cx - 16} 102 Q ${cx} 82 ${cx + 18} 102 Q ${cx + 24} 128 ${cx + 22} 146 L ${cx - 22} 146 Q ${cx - 24} 126 ${cx - 16} 102 Z`}
          fill="var(--accent)"
          fillOpacity="0.24"
          stroke="var(--accent)"
          strokeWidth="1.6"
        />
      ) : (
        <path
          d={`M ${cx + turnSign * 6 - 12} 96 Q ${cx + turnSign * 6} 84 ${cx + turnSign * 6 + 12} 96 Z`}
          fill="var(--accent)"
          fillOpacity="0.35"
          stroke="var(--accent)"
          strokeWidth="1.5"
        />
      )}

      {/* Turn Direction Arrow */}
      <path
        d={`M ${cx + turnSign * 24} 102 Q ${cx + turnSign * 44} 104 ${cx + turnSign * 48} 114`}
        fill="none"
        stroke="var(--gold)"
        strokeWidth="2.4"
      />
      <path
        d={`M ${cx + turnSign * 42} 112 L ${cx + turnSign * 48} 115 L ${cx + turnSign * 50} 108`}
        fill="none"
        stroke="var(--gold)"
        strokeWidth="2.4"
      />
    </g>
  );
}
