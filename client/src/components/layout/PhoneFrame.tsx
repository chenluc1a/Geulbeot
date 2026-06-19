import React from 'react';
import { T } from '../../constants/theme';

interface PhoneFrameProps {
  children: React.ReactNode;
  theme?: 'light' | 'dark';
  statusBar?: boolean;
}

export const PhoneFrame: React.FC<PhoneFrameProps> = ({ 
  children, 
  theme = 'light',
  statusBar = true 
}) => {
  const dark = theme === 'dark';
  
  return (
    <div style={{
      width: "100%", maxWidth: "375px", height: "780px", margin: "20px auto",
      background: dark ? T.seoBg : T.cream,
      borderRadius: "36px", overflow: "hidden", position: "relative",
      border: dark ? "3px solid #2A4060" : `3px solid ${T.border}`,
      display: "flex", flexDirection: "column",
      boxShadow: "0 20px 60px rgba(0,0,0,0.3), 0 0 0 1px rgba(0,0,0,0.1)",
      fontFamily: "'Noto Serif KR', Georgia, serif",
    }}>
      {statusBar && (
        <div style={{
          height: "44px", display: "flex", alignItems: "flex-end", justifyContent: "space-between",
          padding: "0 24px 6px", flexShrink: 0,
          background: dark ? "rgba(13,21,32,0.95)" : "rgba(245,240,232,0.95)",
          zIndex: 10,
        }}>
          <span style={{ fontSize: "13px", fontWeight: 600, color: dark ? T.seoLight : T.ink, fontFamily: "system-ui" }}>9:41</span>
          <div style={{ display: "flex", gap: "4px", alignItems: "center" }}>
            {["●●●●", "▲", "■"].map((s, i) => (
              <span key={i} style={{ fontSize: "10px", color: dark ? T.seoTxt : T.tan }}>{s}</span>
            ))}
          </div>
        </div>
      )}
      <div style={{ flex: 1, overflow: "hidden", display: "flex", flexDirection: "column" }}>
        {children}
      </div>
      <div style={{
        height: "28px", display: "flex", alignItems: "center", justifyContent: "center", flexShrink: 0,
        background: dark ? "rgba(13,21,32,0.95)" : "rgba(245,240,232,0.95)",
        zIndex: 10,
      }}>
        <div style={{ width: "120px", height: "4px", borderRadius: "2px", background: dark ? "rgba(255,255,255,0.15)" : "rgba(0,0,0,0.12)" }} />
      </div>
    </div>
  );
};
