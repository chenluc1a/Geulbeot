import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { PhoneFrame } from '../components/layout/PhoneFrame';
import { BottomNav } from '../components/layout/BottomNav';
import { inyeonApi } from '../services/apiClient';
import { T } from '../constants/theme';

export const InyeonPage: React.FC = () => {
  const navigate = useNavigate();
  const [worryText, setWorryText] = useState('');
  const [isLoading, setIsLoading] = useState(false);

  const handleBloom = async () => {
    if (!worryText.trim()) return;
    setIsLoading(true);
    try {
      await inyeonApi.bloom(worryText);
      // 실제로는 결과를 상태나 전역 Context에 저장. 여기서는 바로 결과 화면으로 이동.
      navigate('/match');
    } catch (e) {
      console.error(e);
      alert('인연을 찾는 중 오류가 발생했습니다.');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <PhoneFrame>
      <div style={{ padding: "16px 20px 10px" }}>
        <div style={{ fontSize: "10px", color: T.gold, letterSpacing: "4px", marginBottom: "4px" }}>인연의 뜰</div>
        <div style={{ fontSize: "20px", fontWeight: 700, color: T.ink }}>고민을 심어보세요</div>
        <div style={{ fontSize: "11px", color: T.tan, marginTop: "4px" }}>뜰에 꽃이 피면, 향기를 따라 글벗이 찾아옵니다</div>
      </div>
      <div style={{ flex: 1, padding: "12px 20px", display: "flex", flexDirection: "column" }}>
        <div style={{
          flex: 1, borderRadius: "16px", padding: "24px 20px",
          background: `linear-gradient(180deg, #F5F0E8, #EDE7D9)`,
          border: `1px solid ${T.border}`, position: "relative",
        }}>
          <div style={{ position: "absolute", bottom: "20px", left: "50%", transform: "translateX(-50%)", fontSize: "40px", opacity: 0.15 }}>🌱</div>
          <textarea
            placeholder="새로운 도전을 하고 싶은데, 주변의 반대가 심해서 자신감이 흔들립니다..."
            value={worryText} onChange={e => setWorryText(e.target.value)}
            style={{
              width: "100%", height: "100%", background: "transparent", border: "none", outline: "none",
              fontFamily: "'Noto Serif KR', serif", fontSize: "14px", color: T.ink, lineHeight: 2, resize: "none",
            }}
          />
        </div>
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginTop: "12px" }}>
          <span style={{ fontSize: "10px", color: T.tan }}>{worryText.length}/300자</span>
          <button 
            onClick={handleBloom}
            disabled={isLoading}
            style={{
              padding: "12px 28px", borderRadius: "24px", border: "none", cursor: isLoading ? "default" : "pointer",
              background: isLoading ? 'transparent' : `linear-gradient(135deg, ${T.gold}, #B8922F)`, 
              color: isLoading ? '#aaa' : T.ink,
              fontSize: "13px", fontWeight: 700, fontFamily: "'Noto Serif KR', serif",
              letterSpacing: "2px", boxShadow: isLoading ? "none" : "0 4px 16px rgba(201,168,76,0.3)",
          }}>
            {isLoading ? '꽃 피는 중...' : '🌸 꽃 피우기'}
          </button>
        </div>
      </div>
      <BottomNav active="inyeon" />
    </PhoneFrame>
  );
};
