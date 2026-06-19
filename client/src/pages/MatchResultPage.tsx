import React from 'react';
import { useNavigate } from 'react-router-dom';
import { PhoneFrame } from '../components/layout/PhoneFrame';
import { BottomNav } from '../components/layout/BottomNav';
import { T, CHARS } from '../constants/theme';

export const MatchResultPage: React.FC = () => {
  const navigate = useNavigate();
  // TODO: 실제 구현에서는 전역 상태나 location.state에서 매칭 결과를 가져와야 함. 일단 세종대왕으로 하드코딩
  const char = CHARS[0]; 

  return (
    <PhoneFrame>
      <div style={{ padding: "16px 20px 8px" }}>
        <div style={{ fontSize: "10px", color: T.gold, letterSpacing: "4px" }}>인연의 뜰</div>
        <div style={{ fontSize: "16px", fontWeight: 700, color: T.ink, marginTop: "4px" }}>인연이 닿았습니다</div>
      </div>
      <div style={{ flex: 1, padding: "0 16px", overflowY: "auto" }}>
        <div style={{
          borderRadius: "16px", padding: "24px 20px", marginBottom: "12px", textAlign: "center",
          background: `linear-gradient(180deg, #F5F0E8, #EDE7D9)`, border: `1px solid ${T.border}`,
        }}>
          <div style={{ fontSize: "40px", marginBottom: "8px" }}>🌸</div>
          <div style={{
            width: "60px", height: "60px", borderRadius: "50%", margin: "0 auto 10px",
            background: char.color, display: "flex", alignItems: "center", justifyContent: "center",
            color: T.cream, fontSize: "22px", fontWeight: 700, boxShadow: `0 4px 16px ${char.color}40`,
          }}>{char.hanja}</div>
          <div style={{ fontSize: "18px", fontWeight: 700, color: T.ink }}>{char.name}</div>
          <div style={{ fontSize: "11px", color: T.tan, marginTop: "2px" }}>{char.tag} · {char.era}</div>
          <div style={{
            marginTop: "12px", padding: "10px 14px", borderRadius: "8px",
            background: "rgba(201,168,76,0.08)", borderLeft: `3px solid ${T.gold}`,
            fontSize: "11px", color: T.brown, lineHeight: 1.8, textAlign: "left",
          }}>
            <div style={{ fontWeight: 600, color: T.accent, fontSize: "10px", marginBottom: "4px" }}>매칭 근거</div>
            "나랏말싸미 듕귁에 달아..." — 반대에도 불구하고 새로운 것을 도모한 경험이 그대의 고민과 닿아 있사옵니다.
          </div>
        </div>

        <div style={{ fontSize: "12px", fontWeight: 600, color: T.ink, marginBottom: "8px", padding: "0 4px" }}>
          어떤 방식으로 대화를 나누시겠습니까?
        </div>

        <div onClick={() => navigate(`/damsodang/${char.id}`)} style={{
          borderRadius: "14px", padding: "18px 16px", marginBottom: "8px", cursor: "pointer",
          background: T.damBg, border: `1px solid ${T.dam}25`,
        }}>
          <div style={{ fontSize: "9px", color: T.dam, letterSpacing: "3px" }}>談笑堂</div>
          <div style={{ fontSize: "16px", fontWeight: 700, color: T.dam, marginTop: "2px" }}>담소당 — 실시간 필담</div>
          <div style={{ fontSize: "11px", color: T.brown, lineHeight: 1.6, marginTop: "4px" }}>☀️ 낮의 대청마루에서 글담을 나눕니다</div>
          <div style={{ display: "flex", gap: "6px", marginTop: "8px" }}>
            {["자연체", "즉시 응답", "사료 카드"].map(t => (
              <span key={t} style={{ fontSize: "9px", color: T.dam, background: `${T.dam}10`, padding: "2px 8px", borderRadius: "8px" }}>{t}</span>
            ))}
          </div>
        </div>

        <div onClick={() => navigate(`/seosingak/inbox/${char.id}`)} style={{
          borderRadius: "14px", padding: "18px 16px", cursor: "pointer",
          background: `linear-gradient(135deg, ${T.seoBg}, #1a2a3c)`, border: "1px solid #2A4060",
        }}>
          <div style={{ fontSize: "9px", color: T.gold, letterSpacing: "3px" }}>書信閣</div>
          <div style={{ fontSize: "16px", fontWeight: 700, color: T.seoLight, marginTop: "2px" }}>서신각 — 먹물 서신</div>
          <div style={{ fontSize: "11px", color: T.seoTxt, lineHeight: 1.6, marginTop: "4px" }}>🌙 밤의 정자에서 기별을 올립니다</div>
          <div style={{ display: "flex", gap: "6px", marginTop: "8px" }}>
            {["격식체", "새벽 도착", "참조 서찰"].map(t => (
              <span key={t} style={{ fontSize: "9px", color: T.seoTxt, background: "rgba(139,168,200,0.1)", padding: "2px 8px", borderRadius: "8px" }}>{t}</span>
            ))}
          </div>
        </div>
      </div>
      <BottomNav active="inyeon" />
    </PhoneFrame>
  );
};
