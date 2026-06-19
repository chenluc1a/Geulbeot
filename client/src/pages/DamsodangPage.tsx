import React, { useState, useEffect, useRef } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { PhoneFrame } from '../components/layout/PhoneFrame';
import { DamsodangSocket, WSMessage } from '../services/damsodangSocket';
import { T, CHARS } from '../constants/theme';

interface Message {
  id: string;
  role: 'user' | 'bot';
  content: string;
  sources?: any[];
}

export const DamsodangPage: React.FC = () => {
  const { characterId } = useParams<{ characterId: string }>();
  const navigate = useNavigate();
  
  const [messages, setMessages] = useState<Message[]>([]);
  const [inputText, setInputText] = useState('');
  const [isReceiving, setIsReceiving] = useState(false);
  
  const socketRef = useRef<DamsodangSocket | null>(null);
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const activeBotMsgId = useRef<string | null>(null);

  const char = CHARS.find(c => c.id === characterId) || CHARS[0];

  useEffect(() => {
    if (!characterId) return;

    socketRef.current = new DamsodangSocket(
      characterId,
      (msg: WSMessage) => {
        if (msg.type === 'token') {
          setIsReceiving(true);
          setMessages(prev => {
            const last = prev[prev.length - 1];
            if (last && last.role === 'bot' && last.id === activeBotMsgId.current) {
              return [...prev.slice(0, -1), { ...last, content: last.content + (msg.data || '') }];
            } else {
              activeBotMsgId.current = Date.now().toString();
              return [...prev, { id: activeBotMsgId.current, role: 'bot', content: msg.data || '' }];
            }
          });
        } else if (msg.type === 'sources') {
          setMessages(prev => {
            const last = prev[prev.length - 1];
            if (last && last.role === 'bot' && last.id === activeBotMsgId.current) {
              return [...prev.slice(0, -1), { ...last, sources: msg.data }];
            }
            return prev;
          });
        } else if (msg.type === 'done') {
          setIsReceiving(false);
          activeBotMsgId.current = null;
        } else if (msg.type === 'error') {
          alert('오류: ' + msg.message);
          setIsReceiving(false);
          activeBotMsgId.current = null;
        }
      },
      () => console.log('WS disconnected')
    );

    return () => socketRef.current?.disconnect();
  }, [characterId]);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  const handleSend = () => {
    if (!inputText.trim() || isReceiving) return;
    setMessages(prev => [...prev, { id: Date.now().toString(), role: 'user', content: inputText }]);
    socketRef.current?.sendMessage(inputText);
    setInputText('');
  };

  return (
    <PhoneFrame statusBar={false}>
      {/* Header */}
      <div style={{
        padding: "10px 16px", background: T.dam, display: "flex", alignItems: "center", gap: "10px", flexShrink: 0,
        height: "64px"
      }}>
        <span onClick={() => navigate('/match')} style={{ fontSize: "14px", color: T.damLight, cursor: "pointer" }}>‹</span>
        <div style={{
          width: "32px", height: "32px", borderRadius: "50%", background: "rgba(255,255,255,0.15)",
          display: "flex", alignItems: "center", justifyContent: "center", color: T.cream, fontSize: "12px", fontWeight: 700,
        }}>{char.hanja}</div>
        <div style={{ flex: 1 }}>
          <div style={{ fontSize: "13px", fontWeight: 600, color: T.cream }}>{char.name}</div>
          <div style={{ fontSize: "9px", color: T.damLight }}>담소당 · 글담 나누기</div>
        </div>
        <div 
          onClick={() => navigate(`/seosingak/inbox/${characterId}`)}
          style={{ fontSize: "9px", color: T.damLight, padding: "3px 8px", border: `1px solid ${T.damLight}50`, borderRadius: "10px", cursor: 'pointer' }}
        >
          서신각
        </div>
      </div>

      {/* Chat Area */}
      <div style={{ flex: 1, padding: "12px 14px", overflowY: "auto", background: T.damBg }}>
        {messages.map(msg => (
          <div key={msg.id} style={{ display: 'flex', flexDirection: 'column', marginBottom: "14px" }}>
            {msg.role === 'user' ? (
              <div style={{ display: "flex", justifyContent: "flex-end" }}>
                <div style={{
                  maxWidth: "78%", background: T.dam, color: "#fff",
                  padding: "11px 14px", borderRadius: "14px 14px 4px 14px",
                  fontSize: "13px", lineHeight: 1.8,
                }}>{msg.content}</div>
              </div>
            ) : (
              <div style={{ display: "flex", gap: "8px" }}>
                <div style={{
                  width: "26px", height: "26px", borderRadius: "50%", flexShrink: 0,
                  background: char.color, display: "flex", alignItems: "center", justifyContent: "center",
                  color: T.cream, fontSize: "10px", fontWeight: 700,
                }}>{char.hanja}</div>
                <div style={{ maxWidth: "calc(100% - 42px)" }}>
                  <div style={{
                    background: T.warm, border: `1px solid ${T.border}`,
                    padding: "12px 14px", borderRadius: "4px 14px 14px 14px",
                    fontSize: "13px", lineHeight: 1.9, color: T.ink,
                  }}>
                    {msg.content}
                    {isReceiving && msg.id === activeBotMsgId.current && <span style={{ opacity: 0.5 }}> 🖊️</span>}
                  </div>
                  {/* 사료 출처 */}
                  {msg.sources && msg.sources.length > 0 && (
                    <div style={{
                      marginTop: "6px", padding: "10px 12px",
                      background: T.cream, borderRadius: "8px", borderLeft: `3px solid ${T.gold}`,
                    }}>
                      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                        <span style={{ fontWeight: 600, color: T.accent, fontSize: "10px" }}>📚 사료 출처</span>
                        <span style={{ fontSize: "9px", color: T.tan }}>펼치기 ▾</span>
                      </div>
                      <div style={{ fontSize: "10px", color: T.brown, marginTop: "4px", lineHeight: 1.6 }}>
                        {msg.sources.map((s, idx) => (
                          <div key={idx}>- {s.source}</div>
                        ))}
                      </div>
                    </div>
                  )}
                </div>
              </div>
            )}
          </div>
        ))}
        {/* 오늘의 사유 카드 힌트 (최종 스트리밍 종료 시 보여주면 좋음) */}
        {!isReceiving && messages.length > 2 && (
          <div style={{
            marginTop: "16px", padding: "12px 14px", borderRadius: "10px",
            background: `linear-gradient(135deg, ${T.gold}08, ${T.gold}15)`,
            border: `1px dashed ${T.gold}40`, textAlign: "center", cursor: "pointer"
          }} onClick={() => navigate('/sayurok')}>
            <div style={{ fontSize: "10px", color: T.gold, letterSpacing: "2px", marginBottom: "4px" }}>오늘의 사유</div>
            <div style={{ fontSize: "11px", color: T.brown, lineHeight: 1.6 }}>대화 속 깊은 사유가 기록되었습니다</div>
            <div style={{ fontSize: "9px", color: T.tan, marginTop: "6px" }}>💾 사유록에서 확인하기</div>
          </div>
        )}
        <div ref={messagesEndRef} />
      </div>

      {/* Input Area */}
      <div style={{
        padding: "10px 14px", borderTop: `1px solid ${T.border}`,
        display: "flex", gap: "8px", alignItems: "center", background: T.paper, flexShrink: 0,
      }}>
        <input 
          style={{
            flex: 1, background: T.cream, border: `1px solid ${T.border}`, outline: "none",
            borderRadius: "20px", padding: "10px 16px", fontSize: "12px", color: T.ink,
          }}
          placeholder="글담을 나누세요..."
          value={inputText}
          onChange={(e) => setInputText(e.target.value)}
          onKeyDown={(e) => { if(e.key === 'Enter') handleSend(); }}
          disabled={isReceiving}
        />
        <button 
          onClick={handleSend}
          disabled={isReceiving || !inputText.trim()}
          style={{
            width: "36px", height: "36px", borderRadius: "50%", flexShrink: 0,
            background: T.dam, display: "flex", alignItems: "center", justifyContent: "center",
            color: "#fff", fontSize: "14px", border: "none", cursor: "pointer",
            opacity: (isReceiving || !inputText.trim()) ? 0.5 : 1
          }}
        >
          ↑
        </button>
      </div>
    </PhoneFrame>
  );
};
