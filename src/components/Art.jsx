// Role artwork drawn as inline SVG (no image files needed): books & cap, chalkboard, shield & gear.
const StudentArt = () => (
  <>
    <ellipse cx="160" cy="215" rx="120" ry="14" fill="rgba(0,0,0,.18)" />
    <rect x="60" y="150" width="200" height="30" rx="6" fill="#fde68a" /><rect x="72" y="120" width="176" height="30" rx="6" fill="#fda4af" />
    <rect x="84" y="90" width="152" height="30" rx="6" fill="#a5b4fc" /><rect x="60" y="150" width="200" height="8" fill="rgba(0,0,0,.12)" />
    <polygon points="160,20 250,58 160,96 70,58" fill="#1e1b4b" /><rect x="150" y="82" width="20" height="18" fill="#312e81" />
    <line x1="238" y1="62" x2="238" y2="104" stroke="#fde047" strokeWidth="4" /><circle cx="238" cy="108" r="7" fill="#fde047" />
    <circle cx="48" cy="60" r="5" fill="#fff" opacity=".9" /><circle cx="282" cy="130" r="4" fill="#fff" opacity=".8" />
  </>
);

const TeacherArt = () => (
  <>
    <ellipse cx="160" cy="218" rx="125" ry="12" fill="rgba(0,0,0,.18)" />
    <rect x="36" y="26" width="248" height="142" rx="10" fill="#115e59" stroke="#d6b88a" strokeWidth="8" />
    <text x="62" y="86" fill="#fff" fontSize="30" fontFamily="cursive">2 + 2 = 4</text>
    <path d="M62 112 q20 -14 40 0 t40 0 t40 0" stroke="#fde68a" strokeWidth="4" fill="none" strokeLinecap="round" />
    <path d="M62 138 h110" stroke="#fff" strokeWidth="4" strokeLinecap="round" opacity=".7" />
    <circle cx="236" cy="70" r="20" fill="none" stroke="#fff" strokeWidth="4" opacity=".8" /><path d="M236 50 v20 l14 8" stroke="#fff" strokeWidth="4" fill="none" strokeLinecap="round" opacity=".8" />
    <rect x="30" y="168" width="260" height="12" rx="4" fill="#b45309" />
    <circle cx="232" cy="158" r="12" fill="#ef4444" /><path d="M232 146 q6 -10 12 -8" stroke="#16a34a" strokeWidth="4" fill="none" strokeLinecap="round" />
    <rect x="70" y="160" width="40" height="8" rx="3" fill="#fff" />
    <line x1="250" y1="190" x2="296" y2="110" stroke="#fde047" strokeWidth="6" strokeLinecap="round" />
  </>
);

const AdminArt = () => (
  <>
    <ellipse cx="160" cy="218" rx="120" ry="12" fill="rgba(0,0,0,.18)" />
    <path d="M160 24 L238 54 V118 C238 168 160 204 160 204 C160 204 82 168 82 118 V54 Z" fill="#fff" opacity=".95" />
    <path d="M160 40 L222 63 V117 C222 156 160 186 160 186 Z" fill="#fde68a" opacity=".55" />
    <polyline points="124,112 150,138 198,86" stroke="#16a34a" strokeWidth="14" fill="none" strokeLinecap="round" strokeLinejoin="round" />
    <circle cx="62" cy="150" r="22" fill="none" stroke="#fff" strokeWidth="9" strokeDasharray="7 6" /><circle cx="62" cy="150" r="12" fill="#fff" opacity=".9" />
    <rect x="250" y="150" width="14" height="32" rx="3" fill="#fff" opacity=".9" /><rect x="270" y="128" width="14" height="54" rx="3" fill="#fde68a" /><rect x="290" y="104" width="14" height="78" rx="3" fill="#fff" opacity=".9" />
    <circle cx="40" cy="60" r="5" fill="#fff" opacity=".9" /><circle cx="286" cy="60" r="4" fill="#fff" opacity=".8" />
  </>
);

const ART = { student: StudentArt, teacher: TeacherArt, admin: AdminArt };

export default function Art({ role = 'student' }) {
  const Piece = ART[role] || StudentArt;
  return <svg viewBox="0 0 320 240" aria-hidden="true"><Piece /></svg>;
}
