import React from 'react';

interface CatSpriteProps {
  catId: string;
  size?: number;
  className?: string;
  isAttacking?: boolean;
}

export const CatSprite: React.FC<CatSpriteProps> = ({
  catId,
  size = 64,
  className = '',
  isAttacking = false,
}) => {
  if (catId.startsWith('enemy_')) {
    const enemyId = catId.slice('enemy_'.length);
    return (
      <span
        className={`inline-flex items-center justify-center shrink-0 ${isAttacking ? 'scale-110 -rotate-6' : ''} transition-transform duration-100 ${className}`}
      >
        <span className="-scale-x-100 inline-flex items-center justify-center">
          <EnemySprite enemyId={enemyId} size={size} />
        </span>
      </span>
    );
  }

  const stroke = '#2D3748';

  const renderAccessory = () => {
    switch (catId) {
      case 'tank_shibunyan':
        return (
          <g>
            {/* Tall rectangular tank body */}
            <rect x="20" y="18" width="44" height="50" rx="14" fill="#FFFFFF" stroke={stroke} strokeWidth="3.5" />
            <polygon points="24,22 20,8 34,18" fill="#FFFFFF" stroke={stroke} strokeWidth="3.2" strokeLinejoin="round" />
            <polygon points="60,22 64,8 50,18" fill="#FFFFFF" stroke={stroke} strokeWidth="3.2" strokeLinejoin="round" />
            {/* Cool sunglasses */}
            <rect x="27" y="30" width="13" height="7" rx="2" fill="#1E293B" />
            <rect x="44" y="30" width="13" height="7" rx="2" fill="#1E293B" />
            <line x1="40" y1="33" x2="44" y2="33" stroke="#1E293B" strokeWidth="2.5" />
            {/* Whiskers & mouth */}
            <path d="M38 43 Q42 46 46 43" fill="none" stroke={stroke} strokeWidth="2.2" strokeLinecap="round" />
            {/* Coffee mug */}
            <rect x="54" y="45" width="14" height="14" rx="2" fill="#F59E0B" stroke={stroke} strokeWidth="2.2" />
            <path d="M68 48 C73 48, 73 56, 68 56" fill="none" stroke={stroke} strokeWidth="2.2" />
            <path d="M58 41 Q60 37 58 34" fill="none" stroke="#94A3B8" strokeWidth="1.8" strokeLinecap="round" />
          </g>
        );
      case 'banchou_nyan':
        return (
          <g>
            {/* Round cat body */}
            <circle cx="42" cy="44" r="24" fill="#FFFFFF" stroke={stroke} strokeWidth="3.5" />
            <polygon points="23,28 19,11 35,21" fill="#FFFFFF" stroke={stroke} strokeWidth="3.2" strokeLinejoin="round" />
            <polygon points="61,28 65,11 49,21" fill="#FFFFFF" stroke={stroke} strokeWidth="3.2" strokeLinejoin="round" />
            {/* Student cap */}
            <path d="M24 26 Q42 16 60 26 L64 31 L20 31 Z" fill="#1E293B" stroke={stroke} strokeWidth="2.5" />
            <rect x="38" y="21" width="8" height="4" rx="1" fill="#FBBF24" />
            {/* Fierce eyes */}
            <line x1="30" y1="38" x2="38" y2="41" stroke={stroke} strokeWidth="2.8" strokeLinecap="round" />
            <line x1="54" y1="38" x2="46" y2="41" stroke={stroke} strokeWidth="2.8" strokeLinecap="round" />
            <circle cx="34" cy="43" r="2.2" fill={stroke} />
            <circle cx="50" cy="43" r="2.2" fill={stroke} />
            <path d="M38 50 Q42 47 46 50" fill="none" stroke={stroke} strokeWidth="2.2" strokeLinecap="round" />
            {/* Wooden sword */}
            <path d="M62 24 L74 52" stroke="#92400E" strokeWidth="5" strokeLinecap="round" />
          </g>
        );
      case 'hachiko_nyan':
        return (
          <g>
            <ellipse cx="42" cy="46" rx="25" ry="21" fill="#FEF3C7" stroke={stroke} strokeWidth="3.5" />
            <polygon points="22,30 18,12 34,24" fill="#F59E0B" stroke={stroke} strokeWidth="3" strokeLinejoin="round" />
            <polygon points="62,30 66,12 50,24" fill="#F59E0B" stroke={stroke} strokeWidth="3" strokeLinejoin="round" />
            <circle cx="34" cy="42" r="2.5" fill={stroke} />
            <circle cx="50" cy="42" r="2.5" fill={stroke} />
            {/* Red scarf */}
            <path d="M22 57 Q42 64 62 57 L58 65 Q42 70 26 65 Z" fill="#EF4444" stroke={stroke} strokeWidth="2" />
            <path d="M38 49 Q42 52 46 49" fill="none" stroke={stroke} strokeWidth="2.2" strokeLinecap="round" />
          </g>
        );
      case 'bonsai_nyan':
        return (
          <g>
            <circle cx="42" cy="46" r="23" fill="#FFFFFF" stroke={stroke} strokeWidth="3.5" />
            <polygon points="24,30 20,14 35,23" fill="#FFFFFF" stroke={stroke} strokeWidth="3" strokeLinejoin="round" />
            <polygon points="60,30 64,14 49,23" fill="#FFFFFF" stroke={stroke} strokeWidth="3" strokeLinejoin="round" />
            {/* Bonsai pot & tree on head */}
            <rect x="33" y="16" width="18" height="8" rx="1.5" fill="#78350F" stroke={stroke} strokeWidth="2" />
            <circle cx="36" cy="11" r="6" fill="#15803D" stroke={stroke} strokeWidth="2" />
            <circle cx="46" cy="10" r="7" fill="#16A34A" stroke={stroke} strokeWidth="2" />
            {/* Calm Zen eyes */}
            <path d="M31 44 Q35 41 38 44" fill="none" stroke={stroke} strokeWidth="2.4" strokeLinecap="round" />
            <path d="M46 44 Q50 41 53 44" fill="none" stroke={stroke} strokeWidth="2.4" strokeLinecap="round" />
            {/* Mustache */}
            <path d="M33 52 Q38 49 42 52 Q46 49 51 52" fill="none" stroke={stroke} strokeWidth="2.4" strokeLinecap="round" />
          </g>
        );
      case 'dj_nyan':
        return (
          <g>
            <circle cx="42" cy="45" r="24" fill="#FFFFFF" stroke={stroke} strokeWidth="3.5" />
            <polygon points="24,29 19,12 35,22" fill="#FFFFFF" stroke={stroke} strokeWidth="3" strokeLinejoin="round" />
            <polygon points="60,29 65,12 49,22" fill="#FFFFFF" stroke={stroke} strokeWidth="3" strokeLinejoin="round" />
            {/* Headphones */}
            <path d="M18 44 C18 20, 66 20, 66 44" fill="none" stroke="#3B82F6" strokeWidth="4.5" />
            <rect x="13" y="37" width="8" height="15" rx="3" fill="#1D4ED8" stroke={stroke} strokeWidth="2" />
            <rect x="63" y="37" width="8" height="15" rx="3" fill="#1D4ED8" stroke={stroke} strokeWidth="2" />
            {/* Visor shades */}
            <rect x="27" y="38" width="30" height="8" rx="3" fill="#0F172A" />
            <line x1="30" y1="42" x2="54" y2="42" stroke="#38BDF8" strokeWidth="2" />
            <path d="M38 53 Q42 56 46 53" fill="none" stroke={stroke} strokeWidth="2.2" strokeLinecap="round" />
          </g>
        );
      case 'master_nyan':
        return (
          <g>
            <circle cx="42" cy="46" r="23" fill="#FFFFFF" stroke={stroke} strokeWidth="3.5" />
            <polygon points="24,30 20,14 35,23" fill="#FFFFFF" stroke={stroke} strokeWidth="3" strokeLinejoin="round" />
            <polygon points="60,30 64,14 49,23" fill="#FFFFFF" stroke={stroke} strokeWidth="3" strokeLinejoin="round" />
            {/* Bowtie & Apron */}
            <polygon points="36,61 42,64 36,67" fill="#7C2D12" stroke={stroke} strokeWidth="1.5" />
            <polygon points="48,61 42,64 48,67" fill="#7C2D12" stroke={stroke} strokeWidth="1.5" />
            {/* Monocle */}
            <circle cx="50" cy="43" r="6" fill="rgba(253,224,71,0.25)" stroke="#D97706" strokeWidth="2.2" />
            <circle cx="34" cy="43" r="2.3" fill={stroke} />
            <circle cx="50" cy="43" r="2.3" fill={stroke} />
            {/* Espresso kettle */}
            <path d="M58 51 L72 47 L70 59 L58 58 Z" fill="#94A3B8" stroke={stroke} strokeWidth="2" />
          </g>
        );
      case 'golden_shibunyan':
        return (
          <g>
            <circle cx="42" cy="45" r="25" fill="#FDE047" stroke="#92400E" strokeWidth="3.5" />
            <polygon points="22,28 17,9 35,20" fill="#FACC15" stroke="#92400E" strokeWidth="3.2" strokeLinejoin="round" />
            <polygon points="62,28 67,9 49,20" fill="#FACC15" stroke="#92400E" strokeWidth="3.2" strokeLinejoin="round" />
            {/* Koban forehead coin */}
            <ellipse cx="42" cy="28" rx="6" ry="9" fill="#FEF08A" stroke="#92400E" strokeWidth="2" />
            <line x1="39" y1="28" x2="45" y2="28" stroke="#92400E" strokeWidth="1.8" />
            {/* Shades */}
            <rect x="26" y="38" width="13" height="8" rx="2" fill="#1E293B" />
            <rect x="45" y="38" width="13" height="8" rx="2" fill="#1E293B" />
            <line x1="39" y1="41" x2="45" y2="41" stroke="#1E293B" strokeWidth="2.5" />
            <path d="M36 53 Q42 58 48 53" fill="none" stroke="#92400E" strokeWidth="2.4" strokeLinecap="round" />
          </g>
        );
      case 'shibunyan':
      default:
        return (
          <g>
            {/* Classic round Shibunyan with sunglasses & cool smirk */}
            <circle cx="42" cy="45" r="24" fill="#FFFFFF" stroke={stroke} strokeWidth="3.5" />
            <polygon points="23,29 18,10 35,22" fill="#FFFFFF" stroke={stroke} strokeWidth="3.2" strokeLinejoin="round" />
            <polygon points="61,29 66,10 49,22" fill="#FFFFFF" stroke={stroke} strokeWidth="3.2" strokeLinejoin="round" />
            {/* Sunglasses */}
            <rect x="26" y="36" width="14" height="8" rx="2" fill="#1E293B" />
            <rect x="44" y="36" width="14" height="8" rx="2" fill="#1E293B" />
            <line x1="40" y1="39" x2="44" y2="39" stroke="#1E293B" strokeWidth="2.5" />
            {/* Glint */}
            <line x1="29" y1="38" x2="32" y2="42" stroke="#94A3B8" strokeWidth="1.5" strokeLinecap="round" />
            <line x1="47" y1="38" x2="50" y2="42" stroke="#94A3B8" strokeWidth="1.5" strokeLinecap="round" />
            {/* Smirk & Whiskers */}
            <path d="M37 50 Q42 54 47 49" fill="none" stroke={stroke} strokeWidth="2.4" strokeLinecap="round" />
            <line x1="16" y1="46" x2="23" y2="47" stroke={stroke} strokeWidth="2" strokeLinecap="round" />
            <line x1="16" y1="52" x2="23" y2="51" stroke={stroke} strokeWidth="2" strokeLinecap="round" />
            <line x1="68" y1="46" x2="61" y2="47" stroke={stroke} strokeWidth="2" strokeLinecap="round" />
            <line x1="68" y1="52" x2="61" y2="51" stroke={stroke} strokeWidth="2" strokeLinecap="round" />
          </g>
        );
    }
  };

  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 84 84"
      className={`${className} ${isAttacking ? 'scale-110 -rotate-6' : ''} transition-transform duration-100`}
      aria-hidden="true"
    >
      {/* Cute stubby legs */}
      <line x1="30" y1="67" x2="28" y2="77" stroke={stroke} strokeWidth="3.5" strokeLinecap="round" />
      <line x1="54" y1="67" x2="56" y2="77" stroke={stroke} strokeWidth="3.5" strokeLinecap="round" />
      {renderAccessory()}
    </svg>
  );
};

interface EnemySpriteProps {
  enemyId: string;
  size?: number;
  isAttacking?: boolean;
  className?: string;
}

export const EnemySprite: React.FC<EnemySpriteProps> = ({
  enemyId,
  size = 64,
  isAttacking = false,
  className = '',
}) => {
  if (enemyId.startsWith('ally_')) {
    const catId = enemyId.slice('ally_'.length);
    return (
      <span
        className={`inline-flex items-center justify-center shrink-0 ${isAttacking ? 'scale-110 rotate-6' : ''} transition-transform duration-100 ${className}`}
      >
        <span className="-scale-x-100 inline-flex items-center justify-center">
          <CatSprite catId={catId} size={size} />
        </span>
      </span>
    );
  }

  const stroke = '#2D3748';

  const isFloating = enemyId === 'bunbun_shibu' || enemyId === 'abyss_bunbun';

  const renderBody = () => {
    switch (enemyId) {
      case 'zombie_wanko':
        return (
          <g>
            <ellipse cx="42" cy="48" rx="23" ry="18" fill="#A78BFA" stroke="#312E81" strokeWidth="3.2" />
            <path d="M52 33 Q62 24 60 40" fill="#8B5CF6" stroke="#312E81" strokeWidth="2.8" />
            <circle cx="32" cy="44" r="3" fill="#FEF08A" />
            <path d="M22 54 L36 54" stroke="#312E81" strokeWidth="2.8" strokeLinecap="round" />
            <path d="M26 54 L28 59 M32 54 L34 59" stroke="#FFFFFF" strokeWidth="2" />
          </g>
        );
      case 'zombie_kaba':
        return (
          <g>
            <rect x="14" y="28" width="56" height="38" rx="14" fill="#7C3AED" stroke="#1E1B4B" strokeWidth="3.5" />
            <circle cx="28" cy="40" r="3.5" fill="#FDE047" />
            <rect x="16" y="48" width="20" height="12" rx="4" fill="#6D28D9" stroke="#1E1B4B" strokeWidth="2.5" />
            <line x1="20" y1="54" x2="32" y2="54" stroke="#F8FAFC" strokeWidth="2.5" />
          </g>
        );
      case 'red_buta':
        return (
          <g>
            <ellipse cx="42" cy="47" rx="26" ry="20" fill="#FB7185" stroke="#881337" strokeWidth="3.5" />
            <polygon points="52,29 60,18 62,32" fill="#FB7185" stroke="#881337" strokeWidth="2.5" />
            <ellipse cx="22" cy="48" rx="7" ry="9" fill="#FDA4AF" stroke="#881337" strokeWidth="2.5" />
            <circle cx="34" cy="40" r="2.8" fill="#1E293B" />
          </g>
        );
      case 'snache':
        return (
          <g>
            {/* White slithering snake outline + white body */}
            <path
              d="M20 48 Q26 68 38 62 T56 64 T72 60"
              fill="none"
              stroke={stroke}
              strokeWidth="17"
              strokeLinecap="round"
            />
            <path
              d="M20 48 Q26 68 38 62 T56 64 T72 60"
              fill="none"
              stroke="#FFFFFF"
              strokeWidth="11.5"
              strokeLinecap="round"
            />
            {/* Raised white head */}
            <ellipse cx="21" cy="46" rx="9" ry="7.5" fill="#FFFFFF" stroke={stroke} strokeWidth="2.8" />
            <circle cx="18.5" cy="44.5" r="2.2" fill={stroke} />
            {/* Tiny tongue */}
            <path d="M12 48 L6 49 M8 49 L5 46.5" stroke="#64748B" strokeWidth="1.8" strokeLinecap="round" />
          </g>
        );
      case 'bunbun_shibu':
        return (
          <g>
            {/* Left & Right Angel/DJ Wings */}
            <path
              d="M25 27 L4 11 L9 25 L6 34 L25 36 Z"
              fill="#F8FAFC"
              stroke={stroke}
              strokeWidth="2.6"
              strokeLinejoin="round"
            />
            <path
              d="M59 27 L80 11 L75 25 L78 34 L59 36 Z"
              fill="#F8FAFC"
              stroke={stroke}
              strokeWidth="2.6"
              strokeLinejoin="round"
            />
            <line x1="10" y1="22" x2="21" y2="28" stroke="#94A3B8" strokeWidth="1.8" strokeLinecap="round" />
            <line x1="74" y1="22" x2="63" y2="28" stroke="#94A3B8" strokeWidth="1.8" strokeLinecap="round" />

            {/* Tucked Mid-Air Feet (not touching ground) */}
            <path d="M34 48 L30 56 L36 57" fill="none" stroke="#7F1D1D" strokeWidth="3.2" strokeLinecap="round" strokeLinejoin="round" />
            <path d="M50 48 L54 56 L48 57" fill="none" stroke="#7F1D1D" strokeWidth="3.2" strokeLinecap="round" strokeLinejoin="round" />

            {/* Floating Body */}
            <circle cx="42" cy="32" r="20" fill="#F87171" stroke="#7F1D1D" strokeWidth="3.4" />
            {/* DJ Headphones */}
            <path d="M22 30 Q22 10 42 10 Q62 10 62 30" fill="none" stroke="#1E293B" strokeWidth="3.2" strokeLinecap="round" />
            <rect x="18" y="25" width="6" height="11" rx="2.5" fill="#38BDF8" stroke="#1E293B" strokeWidth="2" />
            <rect x="60" y="25" width="6" height="11" rx="2.5" fill="#38BDF8" stroke="#1E293B" strokeWidth="2" />

            {/* Face */}
            <line x1="29" y1="25" x2="39" y2="29" stroke="#1E293B" strokeWidth="3" strokeLinecap="round" />
            <circle cx="34" cy="33" r="2.8" fill="#FEF08A" />
            <path d="M27 41 Q36 36 47 42" fill="none" stroke="#1E293B" strokeWidth="2.8" strokeLinecap="round" />
          </g>
        );
      case 'crimson_buta_king':
        return (
          <g>
            {/* Armored Crimson Boar King with Golden Crown */}
            <ellipse cx="42" cy="47" rx="28" ry="21" fill="#DC2626" stroke="#450A0A" strokeWidth="3.8" />
            <polygon points="30,27 36,14 42,24 48,14 54,27" fill="#FACC15" stroke="#78350F" strokeWidth="2.4" strokeLinejoin="round" />
            <ellipse cx="20" cy="48" rx="8" ry="10" fill="#FCA5A5" stroke="#450A0A" strokeWidth="2.8" />
            <path d="M16 55 L8 46 L19 50 Z" fill="#FEF08A" stroke="#450A0A" strokeWidth="2" />
            <line x1="27" y1="36" x2="39" y2="40" stroke="#1E293B" strokeWidth="3.2" strokeLinecap="round" />
            <circle cx="33" cy="42" r="3" fill="#FEF08A" />
          </g>
        );
      case 'abyss_bunbun':
        return (
          <g>
            {/* Dual Spread Demon Bat Wings */}
            <path
              d="M25 27 L2 7 L9 24 L4 36 L15 33 L24 37 Z"
              fill="#4C1D95"
              stroke="#0F172A"
              strokeWidth="2.6"
              strokeLinejoin="round"
            />
            <path
              d="M59 27 L82 7 L75 24 L80 36 L69 33 L60 37 Z"
              fill="#4C1D95"
              stroke="#0F172A"
              strokeWidth="2.6"
              strokeLinejoin="round"
            />
            <line x1="8" y1="18" x2="21" y2="27" stroke="#F43F5E" strokeWidth="1.6" strokeLinecap="round" />
            <line x1="76" y1="18" x2="63" y2="27" stroke="#F43F5E" strokeWidth="1.6" strokeLinecap="round" />

            {/* Tucked Mid-Air Demon Feet */}
            <path d="M33 49 L29 57 L35 58" fill="none" stroke="#F43F5E" strokeWidth="3.2" strokeLinecap="round" strokeLinejoin="round" />
            <path d="M51 49 L55 57 L49 58" fill="none" stroke="#F43F5E" strokeWidth="3.2" strokeLinecap="round" strokeLinejoin="round" />

            {/* Horns */}
            <path d="M29 16 L22 3 L35 12 Z" fill="#F43F5E" stroke="#0F172A" strokeWidth="2.2" />
            <path d="M55 16 L62 3 L49 12 Z" fill="#F43F5E" stroke="#0F172A" strokeWidth="2.2" />

            {/* Floating Demon Body */}
            <circle cx="42" cy="32" r="20.5" fill="#1E1B4B" stroke="#F43F5E" strokeWidth="3.4" />
            <line x1="27" y1="25" x2="39" y2="30" stroke="#FDA4AF" strokeWidth="3" strokeLinecap="round" />
            <circle cx="33" cy="34" r="3" fill="#EF4444" />
            <path d="M26 42 Q36 37 48 43" fill="none" stroke="#FDA4AF" strokeWidth="2.8" strokeLinecap="round" />
          </g>
        );
      case 'wanko':
      default:
        return (
          <g>
            <ellipse cx="42" cy="48" rx="22" ry="17" fill="#FFFFFF" stroke={stroke} strokeWidth="3.2" />
            <path d="M52 33 Q62 24 59 40" fill="#E2E8F0" stroke={stroke} strokeWidth="2.8" />
            <circle cx="31" cy="44" r="2.5" fill={stroke} />
            <ellipse cx="22" cy="48" rx="3.2" ry="2.2" fill={stroke} />
            <path d="M24 54 Q30 56 34 53" fill="none" stroke={stroke} strokeWidth="2.2" strokeLinecap="round" />
          </g>
        );
    }
  };

  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 84 84"
      className={`${isAttacking ? 'scale-110 rotate-6' : ''} transition-transform duration-100 ${className}`}
      aria-hidden="true"
    >
      {isFloating ? (
        <>
          {/* Ground Shadow far beneath hovering enemy */}
          <ellipse
            cx="42"
            cy="78"
            rx="18"
            ry="3.6"
            fill="#0F172A"
            className="animate-shadow-pulse"
          />
          <g className="animate-hover-air">{renderBody()}</g>
        </>
      ) : enemyId === 'snache' ? (
        renderBody()
      ) : (
        <>
          <line x1="30" y1="64" x2="28" y2="76" stroke={stroke} strokeWidth="3.2" strokeLinecap="round" />
          <line x1="54" y1="64" x2="56" y2="76" stroke={stroke} strokeWidth="3.2" strokeLinecap="round" />
          {renderBody()}
        </>
      )}
    </svg>
  );
};

export const GamatotoSprite: React.FC<{
  size?: number;
  className?: string;
  isExploring?: boolean;
}> = ({ size = 64, className = '', isExploring = false }) => {
  const stroke = '#2D3748';
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 84 84"
      className={`${className} ${isExploring ? 'animate-float-slow' : ''}`}
      aria-hidden="true"
    >
      {/* Explorer Backpack */}
      <rect x="52" y="38" width="16" height="24" rx="5" fill="#92400E" stroke={stroke} strokeWidth="2.8" />
      {/* Stubby legs */}
      <line x1="31" y1="67" x2="29" y2="77" stroke={stroke} strokeWidth="3.5" strokeLinecap="round" />
      <line x1="51" y1="67" x2="53" y2="77" stroke={stroke} strokeWidth="3.5" strokeLinecap="round" />
      {/* Cat head/body */}
      <circle cx="40" cy="47" r="22" fill="#FFFFFF" stroke={stroke} strokeWidth="3.5" />
      {/* Ears peeking under helmet */}
      <polygon points="22,32 18,16 32,25" fill="#FFFFFF" stroke={stroke} strokeWidth="3" strokeLinejoin="round" />
      <polygon points="58,32 62,16 48,25" fill="#FFFFFF" stroke={stroke} strokeWidth="3" strokeLinejoin="round" />
      {/* Explorer Pith Helmet */}
      <path d="M18 33 Q40 13 62 33 Z" fill="#FBBF24" stroke={stroke} strokeWidth="3" strokeLinejoin="round" />
      <ellipse cx="40" cy="33" rx="25" ry="5" fill="#F59E0B" stroke={stroke} strokeWidth="2.8" />
      {/* Headlamp */}
      <circle cx="38" cy="24" r="5" fill="#FEF08A" stroke={stroke} strokeWidth="2.2" />
      {/* Cool Shibunyan sunglasses */}
      <rect x="25" y="40" width="12" height="7" rx="2" fill="#1E293B" />
      <rect x="41" y="40" width="12" height="7" rx="2" fill="#1E293B" />
      <line x1="37" y1="43" x2="41" y2="43" stroke="#1E293B" strokeWidth="2.2" />
      {/* Smirk & Scarf */}
      <path d="M35 53 Q40 56 45 52" fill="none" stroke={stroke} strokeWidth="2.3" strokeLinecap="round" />
      <path d="M24 62 Q40 67 56 62 L52 68 Q40 72 28 68 Z" fill="#EF4444" stroke={stroke} strokeWidth="2" />
    </svg>
  );
};
