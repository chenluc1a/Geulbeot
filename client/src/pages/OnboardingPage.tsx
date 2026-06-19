import React from 'react';
import { useNavigate } from 'react-router-dom';
import { PhoneFrame } from '../components/layout/PhoneFrame';
import { T } from '../constants/theme';

export const OnboardingPage: React.FC = () => {
  const navigate = useNavigate();
  
  return (
    <PhoneFrame theme="dark" statusBar={false}>
      <div style={{
        flex: 1, display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center",
        background: `radial-gradient(ellipse at 50% 60%, #1a2a3c 0%, ${T.dark} 70%)`,
        padding: "40px 30px", textAlign: "center", position: "relative", overflow: "hidden",
      }}>
        <div style={{ position: "absolute", top: "15%", left: "50%", transform: "translateX(-50%)", width: "200px", height: "200px", borderRadius: "50%", background: "radial-gradient(circle, rgba(201,168,76,0.06) 0%, transparent 70%)" }} />
        <div style={{ position: "absolute", top: "10%", right: "20%", width: "3px", height: "3px", borderRadius: "50%", background: "#C9A84C60" }} />
        <div style={{ position: "absolute", top: "25%", left: "15%", width: "2px", height: "2px", borderRadius: "50%", background: "#C9A84C40" }} />
        <div style={{ fontSize: "11px", color: T.gold, letterSpacing: "6px", marginBottom: "16px", position: "relative", zIndex: 1 }}>時節因緣</div>
        <div style={{ fontSize: "28px", fontWeight: 300, color: T.seoLight, marginBottom: "8px", lineHeight: 1.5, position: "relative", zIndex: 1 }}>시절인연이<br/>닿았습니다</div>
        <div style={{ width: "40px", height: "1px", background: `linear-gradient(90deg, transparent, ${T.gold}, transparent)`, margin: "20px 0" }} />
        <div style={{ fontSize: "12px", color: T.seoTxt, lineHeight: 1.9, marginBottom: "40px", position: "relative", zIndex: 1 }}>
          사료 속 벗과 나누는<br/>시간을 초월한 대화
        </div>
        <div style={{
          width: "100px", height: "140px", border: `1px solid ${T.gold}40`, borderRadius: "4px",
          display: "flex", alignItems: "center", justifyContent: "center", cursor: "pointer",
          background: `linear-gradient(180deg, rgba(201,168,76,0.03), rgba(201,168,76,0.08))`,
          position: "relative", zIndex: 1,
        }} onClick={() => navigate('/inyeon')}>
          <div style={{ fontSize: "28px", color: T.gold, opacity: 0.6 }}>門</div>
        </div>
        <div style={{ fontSize: "11px", color: T.gold, marginTop: "16px", letterSpacing: "2px", position: "relative", zIndex: 1 }}>문을 여세요</div>
      </div>
    </PhoneFrame>
  );
};
