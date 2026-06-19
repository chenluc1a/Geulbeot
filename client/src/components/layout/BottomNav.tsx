import React from 'react';
import { useNavigate } from 'react-router-dom';
import { T } from '../../constants/theme';

interface BottomNavProps {
  active: 'inyeon' | 'chars' | 'seosingak' | 'sayurok' | 'nondan' | 'settings';
  theme?: 'light' | 'dark';
}

export const BottomNav: React.FC<BottomNavProps> = ({ active, theme = 'light' }) => {
  const navigate = useNavigate();
  const dark = theme === 'dark';
  
  const navItems = dark ? [
    { id: "inyeon", icon: "🌸", label: "인연의 뜰", path: "/inyeon" },
    { id: "seosingak", icon: "✉", label: "서신각", path: "/seosingak/inbox/yi_sun_sin" },
    { id: "sayurok", icon: "📓", label: "사유록", path: "/sayurok" },
    { id: "nondan", icon: "⚖", label: "논단", path: "/nondan" },
    { id: "settings", icon: "⚙", label: "설정", path: "#" },
  ] : [
    { id: "inyeon", icon: "🌸", label: "인연의 뜰", path: "/inyeon" },
    { id: "chars", icon: "👤", label: "인물", path: "/chars" },
    { id: "sayurok", icon: "📓", label: "사유록", path: "/sayurok" },
    { id: "nondan", icon: "⚖", label: "논단", path: "/nondan" },
    { id: "settings", icon: "⚙", label: "설정", path: "#" },
  ];

  return (
    <div style={{
      display: "flex", 
      borderTop: `1px solid ${dark ? 'rgba(201,168,76,0.1)' : T.border}`, 
      background: dark ? "rgba(13,21,32,0.95)" : T.paper, 
      flexShrink: 0,
      paddingBottom: "8px"
    }}>
      {navItems.map(n => (
        <div key={n.id} onClick={() => n.path !== '#' && navigate(n.path)} style={{
          flex: 1, textAlign: "center", padding: "8px 0 6px", cursor: "pointer",
          color: active === n.id ? T.gold : (dark ? T.seoTxt : T.tan),
        }}>
          <div style={{ fontSize: "16px" }}>{n.icon}</div>
          <div style={{ fontSize: "8px", marginTop: "2px", fontWeight: active === n.id ? 700 : 400 }}>{n.label}</div>
        </div>
      ))}
    </div>
  );
};
