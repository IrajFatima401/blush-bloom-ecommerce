import React from 'react';

/**
 * Bespoke Studio SVG Product Illustrations
 * Replaces plain HTML emojis with layered apothecary & atelier vector objects.
 */
export function ProductArtwork({ type = 'serum', tone = 'terracotta', className = '' }) {
  return (
    <div className={`artwork-stage tone-${tone} ${className}`}>
      <div className="artwork-halo" />
      <svg
        viewBox="0 0 220 220"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        className="artwork-svg"
        aria-hidden="true"
      >
        <defs>
          <linearGradient id="glassAmber" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stopColor="#D7826B" />
            <stop offset="55%" stopColor="#A54F3B" />
            <stop offset="100%" stopColor="#6D2F21" />
          </linearGradient>
          <linearGradient id="glassSage" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stopColor="#7C9482" />
            <stop offset="60%" stopColor="#4A6050" />
            <stop offset="100%" stopColor="#2C3B30" />
          </linearGradient>
          <linearGradient id="ceramicSand" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stopColor="#EFE6DA" />
            <stop offset="60%" stopColor="#D8C8B4" />
            <stop offset="100%" stopColor="#B8A48C" />
          </linearGradient>
          <linearGradient id="silkRose" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stopColor="#F0C9BE" />
            <stop offset="50%" stopColor="#D89B8B" />
            <stop offset="100%" stopColor="#AE6D5D" />
          </linearGradient>
          <linearGradient id="goldBrush" x1="0" y1="0" x2="1" y2="0">
            <stop offset="0%" stopColor="#C6A065" />
            <stop offset="50%" stopColor="#EAD1A2" />
            <stop offset="100%" stopColor="#A98248" />
          </linearGradient>
        </defs>

        {/* Studio pedestal shadow */}
        <ellipse cx="110" cy="186" rx="54" ry="8" fill="currentColor" opacity="0.1" />

        {type === 'serum' && (
          <g>
            {/* Rubber pipette bulb */}
            <rect x="98" y="28" width="24" height="24" rx="11" fill="#2A2422" />
            {/* Brushed gold collar */}
            <rect x="93" y="50" width="34" height="14" rx="3" fill="url(#goldBrush)" />
            {/* Bottle neck */}
            <rect x="99" y="64" width="22" height="12" fill="url(#glassAmber)" />
            {/* Apothecary glass body */}
            <rect x="74" y="74" width="72" height="106" rx="18" fill="url(#glassAmber)" />
            {/* Glass specular highlight */}
            <rect x="82" y="82" width="7" height="88" rx="3.5" fill="#FFFFFF" opacity="0.28" />
            {/* Cream apothecary label */}
            <rect x="83" y="102" width="54" height="54" rx="4" fill="#FAF6F0" />
            <line x1="91" y1="116" x2="129" y2="116" stroke="#1C1917" strokeWidth="1.5" />
            <line x1="95" y1="126" x2="125" y2="126" stroke="#8C7A6B" strokeWidth="1.2" />
            <line x1="99" y1="134" x2="121" y2="134" stroke="#8C7A6B" strokeWidth="1.2" />
            <circle cx="110" cy="145" r="3" fill="#B85A46" />
          </g>
        )}

        {type === 'candle' && (
          <g>
            {/* Soft warm flame */}
            <path
              d="M110 44C110 44 118 55 118 62C118 66.4 114.4 70 110 70C105.6 70 102 66.4 102 62C102 55 110 44 110 44Z"
              fill="#E9B468"
            />
            <line x1="110" y1="68" x2="110" y2="78" stroke="#2A2422" strokeWidth="2" />
            {/* Smoked vessel */}
            <rect x="66" y="76" width="88" height="104" rx="10" fill="url(#glassSage)" />
            <ellipse cx="110" cy="78" rx="44" ry="7" fill="#EAE3D7" />
            <rect x="73" y="86" width="7" height="84" rx="3.5" fill="#FFFFFF" opacity="0.22" />
            {/* Minimalist label */}
            <rect x="78" y="104" width="64" height="50" rx="3" fill="#FAF6F0" />
            <line x1="88" y1="119" x2="132" y2="119" stroke="#1C1917" strokeWidth="1.5" />
            <line x1="92" y1="129" x2="128" y2="129" stroke="#7A847B" strokeWidth="1.2" />
            <line x1="98" y1="139" x2="122" y2="139" stroke="#7A847B" strokeWidth="1.2" />
          </g>
        )}

        {type === 'tote' && (
          <g>
            {/* Structured leather/canvas handles */}
            <path
              d="M86 82V54C86 40.7 96.7 30 110 30C123.3 30 134 40.7 134 54V82"
              stroke="#7A5B47"
              strokeWidth="7"
              strokeLinecap="round"
            />
            {/* Architectural canvas body */}
            <path
              d="M58 78H162L154 178C153.5 182.5 149.8 186 145.2 186H74.8C70.2 186 66.5 182.5 66 178L58 78Z"
              fill="url(#ceramicSand)"
            />
            <line x1="63" y1="92" x2="157" y2="92" stroke="#B8A48C" strokeWidth="1.2" />
            {/* Brass rivets */}
            <circle cx="86" cy="85" r="3" fill="url(#goldBrush)" />
            <circle cx="134" cy="85" r="3" fill="url(#goldBrush)" />
            {/* Atelier monogram patch */}
            <rect x="88" y="114" width="44" height="36" rx="3" fill="#FAF6F0" stroke="#C7B6A0" />
            <line x1="96" y1="128" x2="124" y2="128" stroke="#1C1917" strokeWidth="1.5" />
            <line x1="101" y1="137" x2="119" y2="137" stroke="#8C7A6B" strokeWidth="1.2" />
          </g>
        )}

        {type === 'silk' && (
          <g>
            {/* Layered silk rings */}
            <circle cx="110" cy="128" r="44" stroke="url(#ceramicSand)" strokeWidth="22" />
            <circle cx="104" cy="112" r="40" stroke="url(#silkRose)" strokeWidth="22" />
            <circle
              cx="116"
              cy="102"
              r="34"
              stroke="url(#glassAmber)"
              strokeWidth="16"
              opacity="0.88"
            />
            <circle cx="110" cy="112" r="18" fill="var(--bg-surface)" opacity="0.55" />
          </g>
        )}

        {type === 'mist' && (
          <g>
            {/* Frosted cap & gold atomizer */}
            <rect x="97" y="34" width="26" height="24" rx="5" fill="#EFEAE2" stroke="#D5CCC0" />
            <rect x="94" y="58" width="32" height="14" rx="3" fill="url(#goldBrush)" />
            {/* Tall hydrosol cylinder */}
            <rect x="78" y="72" width="64" height="110" rx="14" fill="url(#glassSage)" opacity="0.9" />
            <line x1="110" y1="72" x2="110" y2="174" stroke="#FFFFFF" strokeWidth="1.5" opacity="0.3" />
            <rect x="84" y="82" width="6" height="90" rx="3" fill="#FFFFFF" opacity="0.28" />
            <rect x="87" y="106" width="46" height="50" rx="3" fill="#FAF6F0" />
            <line x1="95" y1="122" x2="125" y2="122" stroke="#1C1917" strokeWidth="1.5" />
            <line x1="99" y1="132" x2="121" y2="132" stroke="#6E7D71" strokeWidth="1.2" />
          </g>
        )}

        {type === 'vase' && (
          <g>
            {/* Botanical dried stem */}
            <path d="M110 86C112 64 124 44 136 32" stroke="#7A6552" strokeWidth="2" strokeLinecap="round" />
            <ellipse cx="125" cy="50" rx="8" ry="4" transform="rotate(-28 125 50)" fill="#A9876D" />
            <ellipse cx="133" cy="36" rx="7" ry="3.5" transform="rotate(-35 133 36)" fill="#C29F84" />
            <path d="M108 86C104 66 94 50 86 40" stroke="#7A6552" strokeWidth="1.8" strokeLinecap="round" />
            <ellipse cx="92" cy="52" rx="7" ry="3.5" transform="rotate(28 92 52)" fill="#8B9D8E" />
            {/* Sculptural ceramic silhouette */}
            <path
              d="M98 78H122L126 96C146 108 154 128 150 154C147 172 134 182 110 182C86 182 73 172 70 154C66 128 74 108 94 96L98 78Z"
              fill="url(#ceramicSand)"
            />
            <path
              d="M88 112C82 126 82 148 90 168"
              stroke="#FFFFFF"
              strokeWidth="4"
              strokeLinecap="round"
              opacity="0.35"
            />
          </g>
        )}

        {type === 'pearl' && (
          <g>
            {/* Two crossed gold vermeil hairpins with baroque pearls */}
            <line x1="60" y1="154" x2="158" y2="74" stroke="url(#goldBrush)" strokeWidth="4.5" strokeLinecap="round" />
            <line x1="64" y1="168" x2="164" y2="92" stroke="url(#goldBrush)" strokeWidth="4.5" strokeLinecap="round" />
            {[
              [136, 92, 11],
              [120, 105, 9.5],
              [105, 117, 8],
              [144, 107, 11],
              [128, 119, 9.5],
              [113, 131, 8],
            ].map(([cx, cy, r], idx) => (
              <g key={idx}>
                <circle cx={cx} cy={cy} r={r} fill="#FAF6F0" stroke="#DFD5C7" strokeWidth="1.2" />
                <circle cx={cx - 3} cy={cy - 3} r={r * 0.3} fill="#FFFFFF" />
              </g>
            ))}
          </g>
        )}

        {type === 'coffret' && (
          <g>
            {/* Keepsake linen coffret box */}
            <rect x="52" y="92" width="116" height="88" rx="8" fill="url(#ceramicSand)" />
            <rect x="48" y="76" width="124" height="22" rx="5" fill="#E5D7C4" />
            {/* Grosgrain terracotta ribbon */}
            <rect x="103" y="76" width="14" height="104" fill="url(#glassAmber)" />
            <path
              d="M110 76C96 58 78 62 84 74C88 80 102 78 110 76Z"
              fill="url(#glassAmber)"
            />
            <path
              d="M110 76C124 58 142 62 136 74C132 80 118 78 110 76Z"
              fill="url(#glassAmber)"
            />
            {/* Embossed seal */}
            <rect x="72" y="118" width="76" height="40" rx="4" fill="#FAF6F0" />
            <line x1="86" y1="133" x2="134" y2="133" stroke="#1C1917" strokeWidth="1.5" />
            <line x1="94" y1="144" x2="126" y2="144" stroke="#8C7A6B" strokeWidth="1.2" />
          </g>
        )}
      </svg>
    </div>
  );
}
