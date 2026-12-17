import React from 'react';

export const SatsMealLogoMark: React.FC<{ className?: string }> = ({ className = 'w-9 h-9' }) => (
  <svg viewBox="0 0 48 48" fill="none" className={className} aria-hidden="true">
    <defs>
      <linearGradient id="smBowlGrad" x1="8" y1="22" x2="40" y2="42" gradientUnits="userSpaceOnUse">
        <stop offset="0%" stopColor="#EC6E34" />
        <stop offset="100%" stopColor="#CA4B14" />
      </linearGradient>
      <linearGradient id="smCoinGrad" x1="16" y1="6" x2="32" y2="24" gradientUnits="userSpaceOnUse">
        <stop offset="0%" stopColor="#F9C75E" />
        <stop offset="100%" stopColor="#E69A1E" />
      </linearGradient>
    </defs>
    <rect x="2" y="2" width="44" height="44" rx="14" fill="#FCE7D6" />
    <circle cx="24" cy="16" r="8.5" fill="url(#smCoinGrad)" />
    <path
      d="M24.8 11.5L21.5 16.4H24.2L23.2 20.5L26.5 15.6H23.8L24.8 11.5Z"
      fill="#FFF9EC"
    />
    <path
      d="M10 25C10 23.8954 10.8954 23 12 23H36C37.1046 23 38 23.8954 38 25C38 32.732 31.732 39 24 39C16.268 39 10 32.732 10 25Z"
      fill="url(#smBowlGrad)"
    />
    <rect x="18" y="38" width="12" height="3.5" rx="1.75" fill="#B6410E" />
  </svg>
);

export const ClayAvatarBadge: React.FC<{
  name: string;
  tone?: 'peach' | 'sage' | 'butter' | 'sky';
  role?: 'sponsor' | 'student' | 'vendor' | 'admin';
  size?: 'sm' | 'md' | 'lg';
}> = ({ name, tone = 'peach', role = 'student', size = 'md' }) => {
  const bgMap = {
    peach: 'from-[#FAD8BE] to-[#F2B88E] text-[#7A3413]',
    sage: 'from-[#D4E4DA] to-[#AFCBB9] text-[#1E4C3C]',
    butter: 'from-[#FBE8B8] to-[#EFCF84] text-[#6E4D0E]',
    sky: 'from-[#D3E5F2] to-[#ACCBE0] text-[#1D4866]',
  };
  const sizeMap = {
    sm: 'w-9 h-9 text-xs rounded-xl',
    md: 'w-11 h-11 text-sm rounded-2xl',
    lg: 'w-14 h-14 text-base rounded-2xl',
  };

  const initials = name
    .split(' ')
    .filter(Boolean)
    .slice(0, 2)
    .map((p) => p[0]?.toUpperCase())
    .join('');

  return (
    <div
      className={`clay-medallion bg-gradient-to-br ${bgMap[tone]} ${sizeMap[size]} flex items-center justify-center font-display font-bold shrink-0 select-none relative`}
      title={`${name} (${role})`}
    >
      {initials || 'SM'}
    </div>
  );
};

export const ClayHeroMealScene: React.FC = () => (
  <svg
    viewBox="0 0 460 360"
    fill="none"
    className="w-full h-auto max-w-[460px] mx-auto select-none"
    role="img"
    aria-label="Warm tactile illustration of a sponsored student meal bowl powered by Lightning satoshis"
  >
    <defs>
      <linearGradient id="heroCardBg" x1="30" y1="20" x2="430" y2="340" gradientUnits="userSpaceOnUse">
        <stop offset="0%" stopColor="#FDFBF6" />
        <stop offset="100%" stopColor="#EFE8DA" />
      </linearGradient>
      <linearGradient id="heroPeachOrb" x1="80" y1="40" x2="260" y2="240" gradientUnits="userSpaceOnUse">
        <stop offset="0%" stopColor="#FBE1CD" />
        <stop offset="100%" stopColor="#F4C4A1" />
      </linearGradient>
      <linearGradient id="heroBowl" x1="140" y1="185" x2="320" y2="285" gradientUnits="userSpaceOnUse">
        <stop offset="0%" stopColor="#EA6B31" />
        <stop offset="100%" stopColor="#C84A14" />
      </linearGradient>
      <linearGradient id="heroSatsCoin" x1="275" y1="54" x2="355" y2="134" gradientUnits="userSpaceOnUse">
        <stop offset="0%" stopColor="#FCD474" />
        <stop offset="100%" stopColor="#E5981D" />
      </linearGradient>
      <filter id="softShadow" x="0" y="0" width="460" height="360" filterUnits="userSpaceOnUse">
        <feDropShadow dx="0" dy="12" stdDeviation="14" floodColor="#2E261C" floodOpacity="0.1" />
      </filter>
    </defs>

    {/* Soft backdrop card */}
    <rect x="24" y="20" width="412" height="316" rx="34" fill="url(#heroCardBg)" stroke="#E6DFD2" strokeWidth="1.5" />

    {/* Soft pastel background shapes */}
    <circle cx="155" cy="145" r="88" fill="url(#heroPeachOrb)" opacity="0.65" />
    <circle cx="332" cy="215" r="64" fill="#D9E6DD" opacity="0.85" />

    {/* Potted campus plant inspired by reference image 3 */}
    <g filter="url(#softShadow)">
      <path d="M74 225H114L108 268C107.4 272.5 103.5 276 99 276H89C84.5 276 80.6 272.5 80 268L74 225Z" fill="#E8C7A5" />
      <rect x="70" y="218" width="48" height="10" rx="5" fill="#F0D5B8" />
      <path d="M94 218V172" stroke="#4D805E" strokeWidth="4" strokeLinecap="round" />
      <ellipse cx="80" cy="189" rx="14" ry="8" transform="rotate(-25 80 189)" fill="#6FA47B" />
      <ellipse cx="109" cy="182" rx="14" ry="8" transform="rotate(24 109 182)" fill="#589066" />
      <ellipse cx="94" cy="164" rx="11" ry="15" fill="#7CB388" />
    </g>

    {/* Floating Bitcoin/Lightning Sats Coin */}
    <g filter="url(#softShadow)">
      <circle cx="318" cy="94" r="38" fill="url(#heroSatsCoin)" />
      <circle cx="318" cy="94" r="30" stroke="#FFF4D8" strokeWidth="2.5" opacity="0.7" />
      <path
        d="M322 76L308 97H319L314 113L329 91H318L322 76Z"
        fill="#FFF9EC"
      />
    </g>

    {/* Steam wisps */}
    <path d="M196 155C192 143 202 135 198 123" stroke="#E5A27B" strokeWidth="4" strokeLinecap="round" opacity="0.7" />
    <path d="M230 148C226 136 236 128 232 116" stroke="#E5A27B" strokeWidth="4" strokeLinecap="round" opacity="0.7" />
    <path d="M264 155C260 143 270 135 266 123" stroke="#E5A27B" strokeWidth="4" strokeLinecap="round" opacity="0.7" />

    {/* Warm Meal Bowl */}
    <g filter="url(#softShadow)">
      {/* Food mound: rice, plantain, greens */}
      <ellipse cx="230" cy="196" rx="74" ry="26" fill="#FBF2DD" />
      <circle cx="204" cy="189" r="14" fill="#7DB07E" />
      <circle cx="248" cy="186" r="16" fill="#F5B841" />
      <circle cx="226" cy="179" r="15" fill="#E87242" />
      <circle cx="264" cy="196" r="11" fill="#639869" />
      {/* Ceramic bowl */}
      <path
        d="M142 198C142 194.686 144.686 192 148 192H312C315.314 192 318 194.686 318 198C318 246.601 278.601 286 230 286C181.399 286 142 246.601 142 198Z"
        fill="url(#heroBowl)"
      />
      <rect x="194" y="282" width="72" height="12" rx="6" fill="#B53E0D" />
      <path d="M164 214C167 235 182 254 202 264" stroke="#F89A6C" strokeWidth="4" strokeLinecap="round" opacity="0.6" />
    </g>

    {/* Tactile QR Voucher Card */}
    <g filter="url(#softShadow)">
      <rect x="306" y="196" width="106" height="96" rx="20" fill="#FFFFFF" stroke="#E5DDD0" strokeWidth="1.5" />
      <rect x="322" y="212" width="38" height="38" rx="8" fill="#25614E" />
      <rect x="328" y="218" width="10" height="10" rx="2" fill="#FFFFFF" />
      <rect x="344" y="218" width="10" height="10" rx="2" fill="#FFFFFF" />
      <rect x="328" y="234" width="10" height="10" rx="2" fill="#FFFFFF" />
      <rect x="344" y="234" width="4" height="4" rx="1" fill="#FFFFFF" />
      <rect x="350" y="240" width="4" height="4" rx="1" fill="#FFFFFF" />
      <rect x="368" y="214" width="30" height="8" rx="4" fill="#E4EDE7" />
      <rect x="368" y="228" width="24" height="6" rx="3" fill="#F2ECE1" />
      <rect x="322" y="262" width="76" height="14" rx="7" fill="#FCE5D3" />
      <text x="360" y="272" textAnchor="middle" fill="#B84412" fontSize="8" fontWeight="700" fontFamily="Plus Jakarta Sans, sans-serif">
        1 MEAL VALID
      </text>
    </g>
  </svg>
);

export const ClayWelcomeCharacter: React.FC<{ variant: 'sponsor' | 'student' | 'vendor' | 'admin' }> = ({
  variant,
}) => {
  const palette = {
    sponsor: { shirt: '#E05D22', bg: '#FBE1CD', accent: '#F8C45E' },
    student: { shirt: '#25614E', bg: '#DCEAE1', accent: '#E05D22' },
    vendor: { shirt: '#D9822B', bg: '#FBF0D6', accent: '#25614E' },
    admin: { shirt: '#3B6482', bg: '#DDEAF3', accent: '#E05D22' },
  }[variant];

  return (
    <svg viewBox="0 0 120 120" fill="none" className="w-24 h-24 shrink-0 select-none" aria-hidden="true">
      <circle cx="60" cy="60" r="54" fill={palette.bg} />
      {/* Shoulders */}
      <path d="M26 104C29 84 43 76 60 76C77 76 91 84 94 104" fill={palette.shirt} />
      {/* Neck */}
      <rect x="52" y="64" width="16" height="16" rx="8" fill="#E8B899" />
      {/* Head */}
      <circle cx="60" cy="48" r="24" fill="#F2C6A7" />
      {/* Ears */}
      <circle cx="35" cy="49" r="5" fill="#EBB998" />
      <circle cx="85" cy="49" r="5" fill="#EBB998" />
      {/* Hair / Cap */}
      <path
        d="M36 44C36 28 47 20 60 20C73 20 84 28 84 44C78 36 70 34 60 34C50 34 42 36 36 44Z"
        fill="#3A2D28"
      />
      {/* Eyes & Warm Smile */}
      <circle cx="51" cy="49" r="2.6" fill="#2A221E" />
      <circle cx="69" cy="49" r="2.6" fill="#2A221E" />
      <circle cx="45" cy="54" r="3.5" fill="#F39B84" opacity="0.55" />
      <circle cx="75" cy="54" r="3.5" fill="#F39B84" opacity="0.55" />
      <path d="M54 57C56 60 64 60 66 57" stroke="#2A221E" strokeWidth="2.4" strokeLinecap="round" />
      {/* Small emblem pin */}
      <circle cx="77" cy="92" r="8" fill={palette.accent} />
      <path d="M78 87.5L74.5 92.5H77.5L76.5 96.5L80 91.5H77L78 87.5Z" fill="#FFFFFF" />
    </svg>
  );
};

export const ClayPeekingAuthCharacter: React.FC<{ role: 'sponsor' | 'student' | 'vendor' }> = ({
  role,
}) => {
  const hoodie = {
    sponsor: { main: '#869F88', dark: '#6E8870', accent: '#E05D22' },
    student: { main: '#7B9982', dark: '#607F67', accent: '#F2B544' },
    vendor: { main: '#8E9E82', dark: '#728267', accent: '#E05D22' },
  }[role];

  return (
    <svg
      viewBox="0 0 220 148"
      fill="none"
      className="w-48 h-auto mx-auto select-none pointer-events-none"
      aria-hidden="true"
    >
      <defs>
        <linearGradient id="peekHoodie" x1="40" y1="88" x2="180" y2="146" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor={hoodie.main} />
          <stop offset="100%" stopColor={hoodie.dark} />
        </linearGradient>
        <linearGradient id="peekSkin" x1="80" y1="30" x2="140" y2="105" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#F9D5BA" />
          <stop offset="100%" stopColor="#ECC0A2" />
        </linearGradient>
        <linearGradient id="peekHair" x1="70" y1="8" x2="150" y2="85" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#654634" />
          <stop offset="100%" stopColor="#432C20" />
        </linearGradient>
        <filter id="peekShadow" x="0" y="0" width="220" height="148" filterUnits="userSpaceOnUse">
          <feDropShadow dx="0" dy="6" stdDeviation="6" floodColor="#2A241D" floodOpacity="0.14" />
        </filter>
      </defs>

      <g filter="url(#peekShadow)">
        {/* Hair top bun */}
        <circle cx="100" cy="24" r="18" fill="url(#peekHair)" />
        {/* Hair back */}
        <ellipse cx="110" cy="52" rx="41" ry="35" fill="url(#peekHair)" />

        {/* Ears */}
        <circle cx="69" cy="64" r="8" fill="#EBBF9F" />
        <circle cx="151" cy="64" r="8" fill="#EBBF9F" />

        {/* Face */}
        <ellipse cx="110" cy="63" rx="35" ry="31" fill="url(#peekSkin)" />

        {/* Soft bangs */}
        <path
          d="M74 53C77 35 92 26 110 26C128 26 143 35 146 53C135 42 123 39 110 42C97 39 85 42 74 53Z"
          fill="url(#peekHair)"
        />
        {/* Side wisps */}
        <path d="M74 55C70 64 73 72 78 75" stroke="#4D3325" strokeWidth="4" strokeLinecap="round" />
        <path d="M146 55C150 64 147 72 142 75" stroke="#4D3325" strokeWidth="4" strokeLinecap="round" />

        {/* Rosy cheeks */}
        <ellipse cx="86" cy="70" rx="6.5" ry="4" fill="#F29B82" opacity="0.55" />
        <ellipse cx="134" cy="70" rx="6.5" ry="4" fill="#F29B82" opacity="0.55" />

        {/* Playful winking eye & bright eye */}
        <path d="M90 61C93 57 99 57 102 61" stroke="#36241B" strokeWidth="3.2" strokeLinecap="round" />
        <circle cx="126" cy="60" r="6" fill="#2A1D17" />
        <circle cx="128" cy="58" r="2.1" fill="#FFFFFF" />

        {/* Big cheerful smile */}
        <path
          d="M100 72C102 82 118 82 120 72H100Z"
          fill="#8E3B36"
        />
        <path d="M104 77C107 79 113 79 116 77" stroke="#EF8D84" strokeWidth="3" strokeLinecap="round" />

        {/* Hoodie collar & shoulders resting on form card */}
        <path
          d="M42 134C46 108 72 95 110 95C148 95 174 108 178 134H42Z"
          fill="url(#peekHoodie)"
        />
        <path
          d="M84 96C94 104 126 104 136 96"
          stroke={hoodie.dark}
          strokeWidth="4"
          strokeLinecap="round"
        />

        {/* Peeking forearms & hands resting on card edge */}
        <rect x="38" y="122" width="54" height="20" rx="10" fill={hoodie.main} />
        <rect x="128" y="122" width="54" height="20" rx="10" fill={hoodie.main} />
        <ellipse cx="94" cy="133" rx="11" ry="8" fill="#F6CEB2" />
        <ellipse cx="144" cy="126" rx="10" ry="8" fill="#F6CEB2" />
        {/* Tiny Sats pin on sleeve */}
        <circle cx="58" cy="131" r="6" fill={hoodie.accent} />
        <path d="M58.5 127.5L56 131.2H58.2L57.5 134.5L60 130.8H57.8L58.5 127.5Z" fill="#FFF" />
      </g>
    </svg>
  );
};

export const ClayBotanicalLeft: React.FC = () => (
  <svg viewBox="0 0 140 210" fill="none" className="w-28 h-auto select-none" aria-hidden="true">
    <defs>
      <filter id="potShadow" x="0" y="0" width="140" height="210" filterUnits="userSpaceOnUse">
        <feDropShadow dx="0" dy="10" stdDeviation="10" floodColor="#2A332B" floodOpacity="0.14" />
      </filter>
    </defs>
    <g filter="url(#potShadow)">
      <path d="M40 132H100L93 188C92.3 193.5 87.6 198 82 198H58C52.4 198 47.7 193.5 47 188L40 132Z" fill="#89A08B" />
      <rect x="35" y="124" width="70" height="13" rx="6.5" fill="#9BB19D" />
      <circle cx="70" cy="162" r="14" fill="#A5BAA7" opacity="0.5" />
      <path d="M70 124V40" stroke="#6E8770" strokeWidth="4.5" strokeLinecap="round" />
      <ellipse cx="48" cy="96" rx="18" ry="10" transform="rotate(-28 48 96)" fill="#8CA68E" />
      <ellipse cx="92" cy="86" rx="18" ry="10" transform="rotate(26 92 86)" fill="#78947B" />
      <ellipse cx="50" cy="64" rx="16" ry="9" transform="rotate(-22 50 64)" fill="#9BB49D" />
      <ellipse cx="90" cy="54" rx="15" ry="9" transform="rotate(24 90 54)" fill="#86A188" />
      <ellipse cx="70" cy="30" rx="12" ry="18" fill="#9CB59E" />
    </g>
  </svg>
);

export const ClayBowlRight: React.FC = () => (
  <svg viewBox="0 0 150 130" fill="none" className="w-32 h-auto select-none" aria-hidden="true">
    <defs>
      <filter id="bowlRightShadow" x="0" y="0" width="150" height="130" filterUnits="userSpaceOnUse">
        <feDropShadow dx="0" dy="10" stdDeviation="10" floodColor="#2A332B" floodOpacity="0.14" />
      </filter>
    </defs>
    <g filter="url(#bowlRightShadow)">
      <circle cx="98" cy="34" r="20" fill="#F6C456" />
      <path d="M100 22L91 36H98L95 46L105 32H98L100 22Z" fill="#FFFDF4" />
      <ellipse cx="74" cy="64" rx="44" ry="15" fill="#FBF2DD" />
      <circle cx="58" cy="60" r="9" fill="#84A486" />
      <circle cx="84" cy="59" r="10" fill="#EA7B47" />
      <path
        d="M28 66C28 63.8 29.8 62 32 62H116C118.2 62 120 63.8 120 66C120 91.4 99.4 112 74 112C48.6 112 28 91.4 28 66Z"
        fill="#89A08B"
      />
      <rect x="54" y="109" width="40" height="7" rx="3.5" fill="#6D8570" />
    </g>
  </svg>
);
