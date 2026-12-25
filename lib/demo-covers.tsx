/* Pictures for the demo pages, drawn in SVG. */
import type { ReactNode } from "react";

const S = ({ children, bg }: { children: ReactNode; bg: string }) => <svg viewBox="0 0 200 200" preserveAspectRatio="xMidYMid slice" style={{ background: bg }}>{children}</svg>;
export const range = (n: number) => Array.from({ length: n }, (_, i) => i);

export const ART: Record<string, ReactNode> = {
  coast: <S bg="#f6b73c"><circle cx="100" cy="112" r="52" fill="#e8431a" />{range(5).map((i) => <rect key={i} x="0" y={118 + i * 17} width="200" height={5 + i * 2.6} fill="#17324d" />)}</S>,
  rooms: <S bg="#1f3bff">{range(6).map((i) => <path key={i} d={`M${20 + i * 14} 200V${70 + i * 16}a${80 - i * 14} ${80 - i * 14} 0 0 1 ${160 - i * 28} 0V200z`} fill={i % 2 ? "#1f3bff" : "#ffd0dc"} />)}</S>,
  night: <S bg="#15151b"><circle cx="128" cy="76" r="46" fill="#f3ead6" /><circle cx="110" cy="66" r="46" fill="#15151b" /><path d="M0 200V150l40-34 34 28 46-50 80 62v44z" fill="#6b4fd8" /></S>,
  paper: <S bg="#f3ead6">{range(4).map((i) => range(4).map((j) => <path key={`${i}${j}`} d="M0 0h50a50 50 0 0 1-50 50z" transform={`translate(${j * 50} ${i * 50}) rotate(${((i * 3 + j * 5) % 4) * 90} 25 25)`} fill={["#0b7a50", "#e8431a", "#17171a", "#f6b73c"][(i + j * 3) % 4]} />))}</S>,
  wave: <S bg="#0b7a50">{range(9).map((i) => <path key={i} d={`M-20 ${20 + i * 22}q30-30 60 0t60 0t60 0t60 0`} fill="none" stroke="#d7f25a" strokeWidth={3 + i} />)}</S>,
  sun: <S bg="#ffd0dc">{range(16).map((i) => <path key={i} d="M100 100L92-60h16z" transform={`rotate(${i * 22.5} 100 100)`} fill="#e8431a" />)}<circle cx="100" cy="100" r="38" fill="#ffd0dc" /><circle cx="100" cy="100" r="24" fill="#17171a" /></S>,
  steps: <S bg="#e8431a">{range(7).map((i) => <rect key={i} x={i * 29} y={170 - i * 26} width="29" height="200" fill={i % 2 ? "#17171a" : "#f3ead6"} />)}</S>,
  dots: <S bg="#c9d6ff">{range(7).map((i) => range(7).map((j) => <circle key={`${i}${j}`} cx={16 + j * 28} cy={16 + i * 28} r={3 + 9 * Math.abs(Math.round(Math.sin((i * j + i) * 0.55) * 100) / 100)} fill="#1f3bff" />))}</S>,
  door: <S bg="#17324d"><path d="M60 200V84a40 40 0 0 1 80 0v116z" fill="#f6b73c" /><path d="M140 200l60-0V170z M60 200h80l50 0" fill="#f6b73c" opacity=".4" /><circle cx="126" cy="140" r="4" fill="#17324d" /></S>,
};
