import React from 'react';
import { useNavigate } from 'react-router-dom';
import { PhoneFrame } from '../components/layout/PhoneFrame';
import { BottomNav } from '../components/layout/BottomNav';
import { T, CHARS } from '../constants/theme';

export const CharSelectPage: React.FC = () => {
  const navigate = useNavigate();

  return (
    <PhoneFrame>
      <div style={{ padding: "16px 20px 10px" }}>
        <div style={{ fontSize: "10px", color: T.gold, letterSpacing: "4px" }}>글벗</div>
        <div style={{ fontSize: "20px", fontWeight: 700, color: T.ink }}>인물 선택</div>
      </div>
      <div style={{ flex: 1, padding: "0 16px", overflowY: "auto" }}>
        {CHARS.map((c, i) => (
          <div key={i} onClick={() => navigate('/match')} style={{
            display: "flex", gap: "12px", padding: "14px", marginBottom: "8px",
            borderRadius: "12px", border: `1px solid ${T.border}`, cursor: "pointer",
            background: T.paper,
          }}>
            <div style={{
              width: "48px", height: "48px", borderRadius: "50%", flexShrink: 0,
              background: c.color, display: "flex", alignItems: "center", justifyContent: "center",
              color: T.cream, fontSize: "18px", fontWeight: 700,
            }}>{c.hanja}</div>
            <div style={{ flex: 1 }}>
              <div style={{ fontSize: "14px", fontWeight: 600, color: T.ink }}>{c.name}</div>
              <div style={{ fontSize: "10px", color: T.tan, marginTop: "1px" }}>{c.tag} · {c.era}</div>
              <div style={{ fontSize: "11px", color: T.brown, marginTop: "4px", lineHeight: 1.5 }}>{c.desc}</div>
            </div>
          </div>
        ))}
      </div>
      <BottomNav active="chars" />
    </PhoneFrame>
  );
};

export const SayurokPage: React.FC = () => {
  return (
    <PhoneFrame>
      <div style={{ padding: "16px 20px 10px", flexShrink: 0 }}>
        <div style={{ fontSize: "10px", color: T.gold, letterSpacing: "4px" }}>思惟錄</div>
        <div style={{ fontSize: "20px", fontWeight: 700, color: T.ink }}>사유록</div>
        <div style={{ fontSize: "11px", color: T.tan, marginTop: "2px" }}>나눈 글담과 서신의 기록</div>
      </div>
      <div style={{ display: "flex", gap: "4px", padding: "0 16px 10px", flexShrink: 0 }}>
        {["전체", "담소당", "서신각", "사유카드"].map((t, i) => (
          <span key={t} style={{
            fontSize: "10px", padding: "4px 10px", borderRadius: "12px", cursor: "pointer",
            background: i === 0 ? `${T.gold}15` : T.paper, color: i === 0 ? T.gold : T.tan,
            border: `1px solid ${i === 0 ? T.gold + "40" : T.border}`,
          }}>{t}</span>
        ))}
      </div>
      <div style={{ flex: 1, padding: "0 16px", overflowY: "auto" }}>
        {/* 사유 카드 */}
        <div style={{
          padding: "14px", borderRadius: "10px", marginBottom: "8px",
          background: `linear-gradient(135deg, ${T.gold}06, ${T.gold}12)`,
          border: `1px solid ${T.gold}25`,
        }}>
          <div style={{ display: "flex", justifyContent: "space-between", marginBottom: "6px" }}>
            <span style={{ fontSize: "9px", color: T.gold, letterSpacing: "2px" }}>오늘의 사유</span>
            <span style={{ fontSize: "9px", color: T.tan }}>오늘 14:32</span>
          </div>
          <div style={{ fontSize: "13px", color: T.ink, fontWeight: 500, lineHeight: 1.7 }}>
            "반대가 심할수록, 해볼 만한 가치가 있다"
          </div>
          <div style={{ fontSize: "10px", color: T.brown, marginTop: "6px" }}>세종대왕 · 담소당</div>
        </div>
        {/* 담소당 기록 */}
        <div style={{ padding: "14px", borderRadius: "10px", marginBottom: "8px", background: T.paper, border: `1px solid ${T.border}` }}>
          <div style={{ display: "flex", alignItems: "center", gap: "6px", marginBottom: "8px" }}>
            <span style={{ fontSize: "9px", padding: "2px 6px", borderRadius: "3px", background: `${T.dam}12`, color: T.dam, fontWeight: 600 }}>담소당</span>
            <span style={{ fontSize: "9px", color: T.tan }}>어제 15:20 · 12분 대화</span>
          </div>
          <div style={{ fontSize: "12px", color: T.ink, fontWeight: 500 }}>새로운 도전에 대한 고민</div>
          <div style={{ fontSize: "10px", color: T.brown, marginTop: "4px", lineHeight: 1.6 }}>세종대왕과 한글 창제 당시의 반대에 대해 이야기를 나눔</div>
          <div style={{ fontSize: "9px", color: T.gold, marginTop: "6px" }}>📚 사료 2건 참조</div>
        </div>
        {/* 서신각 기록 */}
        <div style={{ padding: "14px", borderRadius: "10px", marginBottom: "8px", background: T.paper, border: `1px solid ${T.border}` }}>
          <div style={{ display: "flex", alignItems: "center", gap: "6px", marginBottom: "8px" }}>
            <span style={{ fontSize: "9px", padding: "2px 6px", borderRadius: "3px", background: `${T.seo}15`, color: T.seo, fontWeight: 600 }}>서신각</span>
            <span style={{ fontSize: "9px", color: T.tan }}>오늘 새벽 · 서신 1통</span>
          </div>
          <div style={{ fontSize: "12px", color: T.ink, fontWeight: 500 }}>이순신 장군의 답신</div>
          <div style={{ fontSize: "10px", color: T.brown, marginTop: "4px", lineHeight: 1.6 }}>"옳다고 믿는 바를 행하지 않으면 후회만 남는 법이오"</div>
          <div style={{ fontSize: "9px", color: T.gold, marginTop: "6px" }}>📜 참조 서찰 2건</div>
        </div>
      </div>
      <BottomNav active="sayurok" />
    </PhoneFrame>
  );
};

export const NondanPage: React.FC = () => {
  return (
    <PhoneFrame>
      <div style={{ padding: "16px 20px 10px", flexShrink: 0 }}>
        <div style={{ fontSize: "10px", color: T.gold, letterSpacing: "4px" }}>論壇</div>
        <div style={{ fontSize: "20px", fontWeight: 700, color: T.ink }}>논단</div>
        <div style={{ fontSize: "11px", color: T.tan, marginTop: "2px" }}>시대를 초월한 토론</div>
      </div>
      <div style={{ padding: "0 16px 10px", flexShrink: 0 }}>
        <div style={{
          padding: "12px 14px", borderRadius: "10px", background: T.paper, border: `1px solid ${T.border}`,
          display: "flex", alignItems: "center", gap: "10px",
        }}>
          <div style={{ width: "32px", height: "32px", borderRadius: "50%", background: T.grn, display: "flex", alignItems: "center", justifyContent: "center", color: T.cream, fontSize: "12px", fontWeight: 700 }}>世</div>
          <span style={{ fontSize: "12px", color: T.tan }}>vs</span>
          <div style={{ width: "32px", height: "32px", borderRadius: "50%", background: T.seo, display: "flex", alignItems: "center", justifyContent: "center", color: T.cream, fontSize: "12px", fontWeight: 700 }}>李</div>
          <div style={{ flex: 1 }}>
            <div style={{ fontSize: "12px", fontWeight: 600, color: T.ink }}>세종대왕 vs 이순신</div>
            <div style={{ fontSize: "9px", color: T.tan }}>관전 모드 · 진행 중</div>
          </div>
        </div>
      </div>
      <div style={{
        margin: "0 16px 8px", padding: "10px 14px", borderRadius: "8px",
        background: `${T.gold}08`, borderLeft: `3px solid ${T.gold}`,
      }}>
        <div style={{ fontSize: "10px", color: T.gold, fontWeight: 600, marginBottom: "4px" }}>주제</div>
        <div style={{ fontSize: "12px", color: T.ink, lineHeight: 1.6 }}>"리더는 백성의 뜻을 따라야 하는가, 신념을 관철해야 하는가?"</div>
      </div>
      <div style={{ flex: 1, padding: "0 16px", overflowY: "auto" }}>
        {/* 세종 발언 */}
        <div style={{ display: "flex", gap: "8px", marginBottom: "12px" }}>
          <div style={{ width: "24px", height: "24px", borderRadius: "50%", background: T.grn, display: "flex", alignItems: "center", justifyContent: "center", color: T.cream, fontSize: "9px", fontWeight: 700, flexShrink: 0 }}>世</div>
          <div style={{
            padding: "10px 12px", borderRadius: "4px 12px 12px 12px",
            background: `${T.grn}10`, border: `1px solid ${T.grn}20`,
            fontSize: "12px", color: T.ink, lineHeight: 1.8, maxWidth: "85%",
          }}>
            백성이 말하고자 하는 바가 있어도 제 뜻을 펴지 못하는 사람이 많으니, 리더는 마땅히 백성의 목소리를 먼저 들어야 하오.
          </div>
        </div>
        {/* 이순신 반론 */}
        <div style={{ display: "flex", gap: "8px", marginBottom: "12px" }}>
          <div style={{ width: "24px", height: "24px", borderRadius: "50%", background: T.seo, display: "flex", alignItems: "center", justifyContent: "center", color: T.cream, fontSize: "9px", fontWeight: 700, flexShrink: 0 }}>李</div>
          <div style={{
            padding: "10px 12px", borderRadius: "4px 12px 12px 12px",
            background: `${T.seo}10`, border: `1px solid ${T.seo}20`,
            fontSize: "12px", color: T.ink, lineHeight: 1.8, maxWidth: "85%",
          }}>
            전장에서는 백성의 뜻만 따를 수 없사옵니다. 신립이 탄금대에서 백성의 두려움을 따랐다면 어찌 되었겠소? 때로는 신념이 백성을 지키는 법이오.
          </div>
        </div>
      </div>
      <div style={{
        padding: "10px 16px", borderTop: `1px solid ${T.border}`,
        display: "flex", gap: "8px", alignItems: "center", background: T.paper, flexShrink: 0,
      }}>
        <div style={{ flex: 1, background: T.cream, border: `1px solid ${T.border}`, borderRadius: "18px", padding: "9px 14px", fontSize: "11px", color: T.tan }}>토론에 참여하기...</div>
        <div style={{ padding: "8px 14px", borderRadius: "18px", background: T.gold, color: T.dark, fontSize: "11px", fontWeight: 600, cursor: "pointer" }}>참여</div>
      </div>
      <BottomNav active="nondan" />
    </PhoneFrame>
  );
};
