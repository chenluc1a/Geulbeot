import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { PhoneFrame } from '../components/layout/PhoneFrame';
import { BottomNav } from '../components/layout/BottomNav';
import { seosingakApi } from '../services/apiClient';
import { T, CHARS } from '../constants/theme';

/* 1. 서신각 수신함 */
export const SeosingakInboxPage: React.FC = () => {
  const { characterId } = useParams<{ characterId: string }>();
  const navigate = useNavigate();
  const [letters, setLetters] = useState<any[]>([]);

  const char = CHARS.find(c => c.id === characterId) || CHARS[1]; // 이순신 디폴트

  useEffect(() => {
    setLetters([
      { id: '1', status: 'queued', title: `${char.name}의 기별`, time: '오늘 새벽', unread: true },
      { id: '2', status: 'read', title: '이전 서신', time: '어제 저녁', unread: false, preview: '그대의 기별을 받고 밤새 사유하였사옵니다. 새로운 도전을 두려워하지 마시오...' }
    ]);
  }, [char]);

  return (
    <PhoneFrame theme="dark">
      <div style={{ padding: "16px 20px 10px", flexShrink: 0 }}>
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
          <div>
            <div style={{ fontSize: "10px", color: T.gold, letterSpacing: "4px" }}>書信閣</div>
            <div style={{ fontSize: "20px", fontWeight: 700, color: T.seoLight }}>서신각</div>
          </div>
          <span onClick={() => navigate(`/damsodang/${characterId}`)} style={{ fontSize: "11px", color: T.seoTxt, cursor: "pointer", padding: "4px 10px", border: `1px solid ${T.seoTxt}30`, borderRadius: "8px" }}>담소당</span>
        </div>
        <div style={{ fontSize: "11px", color: T.seoTxt, marginTop: "4px" }}>도착한 서신 2통 · 미열람 1통</div>
      </div>
      <div style={{ flex: 1, padding: "0 16px", overflowY: "auto" }}>
        {letters.map(letter => (
          <div key={letter.id} 
            onClick={() => letter.unread ? navigate(`/seosingak/read/${letter.id}`) : null}
            style={{
              background: letter.unread ? "rgba(201,168,76,0.05)" : "rgba(255,255,255,0.03)", 
              border: letter.unread ? `1px solid rgba(201,168,76,0.2)` : `1px solid rgba(255,255,255,0.06)`,
              borderRadius: "12px", padding: "16px", marginBottom: "10px", position: "relative", cursor: "pointer"
            }}>
            {letter.unread && (
              <div style={{
                position: "absolute", top: "-6px", right: "12px",
                background: T.gold, color: T.dark, fontSize: "8px",
                fontWeight: 700, padding: "2px 8px", borderRadius: "4px",
              }}>기별 도착</div>
            )}
            <div style={{ display: "flex", alignItems: "center", gap: "10px", marginBottom: letter.unread ? "10px" : "6px" }}>
              <div style={{
                width: "36px", height: "36px", borderRadius: "50%",
                background: char.color, display: "flex", alignItems: "center", justifyContent: "center",
                color: T.seoLight, fontSize: "14px", fontWeight: 700,
              }}>{char.hanja}</div>
              <div style={{ flex: 1 }}>
                <div style={{ fontSize: "14px", fontWeight: 600, color: T.seoLight }}>{letter.title}</div>
                <div style={{ fontSize: "10px", color: letter.unread ? T.seoTxt : "#6B8AAD" }}>{letter.time} {letter.unread ? '· 먹물 서신' : '· 읽음'}</div>
              </div>
            </div>
            
            {letter.unread ? (
              <div style={{
                background: "rgba(201,168,76,0.04)", border: `1px dashed rgba(201,168,76,0.25)`,
                borderRadius: "8px", padding: "18px", textAlign: "center",
              }}>
                <div style={{ fontSize: "22px", marginBottom: "4px" }}>🔒</div>
                <div style={{ fontSize: "10px", color: T.gold, letterSpacing: "1px" }}>봉인을 열어 서신을 읽으세요</div>
              </div>
            ) : (
              <div style={{ fontSize: "11px", color: T.seoTxt, lineHeight: 1.7, paddingLeft: "46px" }}>
                "{letter.preview}"
              </div>
            )}
          </div>
        ))}
      </div>
      
      <div style={{ padding: "12px 16px", flexShrink: 0 }}>
        <div 
          onClick={() => navigate(`/seosingak/compose/${characterId}`)}
          style={{
            background: `linear-gradient(135deg, ${T.gold}, #B8922F)`, color: T.dark,
            textAlign: "center", padding: "13px", borderRadius: "12px",
            fontWeight: 600, fontSize: "13px", cursor: "pointer", letterSpacing: "2px",
          }}>✉ 기별 올리기</div>
      </div>
      <BottomNav active="seosingak" theme="dark" />
    </PhoneFrame>
  );
};

/* 2. 서신각 기별 올리기 (편지 쓰기) */
export const SeosingakComposePage: React.FC = () => {
  const { characterId } = useParams<{ characterId: string }>();
  const navigate = useNavigate();
  const [content, setContent] = useState('');
  const [isSending, setIsSending] = useState(false);

  const char = CHARS.find(c => c.id === characterId) || CHARS[1];

  const handleSend = async () => {
    if (!content.trim()) return;
    setIsSending(true);
    try {
      await seosingakApi.send(characterId || '', content);
      alert('기별이 성공적으로 발송되었습니다.');
      navigate(-1);
    } catch (e) {
      alert('발송 실패!');
    } finally {
      setIsSending(false);
    }
  };

  return (
    <PhoneFrame theme="dark" statusBar={false}>
      <div style={{
        padding: "12px 18px", display: "flex", alignItems: "center", justifyContent: "space-between",
        borderBottom: "1px solid rgba(201,168,76,0.15)", flexShrink: 0,
        height: "64px"
      }}>
        <span onClick={() => navigate(-1)} style={{ fontSize: "12px", color: T.seoTxt, cursor: "pointer" }}>취소</span>
        <span style={{ fontSize: "14px", fontWeight: 600, color: T.seoLight }}>기별 올리기</span>
        <span onClick={handleSend} style={{ fontSize: "12px", color: T.gold, fontWeight: 600, cursor: "pointer" }}>
          {isSending ? '전송중...' : '발송'}
        </span>
      </div>
      
      <div style={{ padding: "10px 18px", display: "flex", alignItems: "center", gap: "8px", borderBottom: "1px solid rgba(255,255,255,0.05)", flexShrink: 0 }}>
        <span style={{ fontSize: "10px", color: "#6B8AAD" }}>받는 분</span>
        <div style={{ display: "flex", alignItems: "center", gap: "5px", background: "rgba(201,168,76,0.08)", padding: "4px 10px", borderRadius: "10px" }}>
          <div style={{ width: "18px", height: "18px", borderRadius: "50%", background: char.color, display: "flex", alignItems: "center", justifyContent: "center", color: T.cream, fontSize: "8px", fontWeight: 700 }}>{char.hanja}</div>
          <span style={{ fontSize: "11px", color: T.seoLight }}>{char.name}</span>
        </div>
      </div>
      
      <div style={{
        flex: 1, margin: "12px 16px", borderRadius: "8px",
        background: "linear-gradient(180deg, #F5F0E8, #EDE7D9)",
        border: `1px solid ${T.gold}30`, padding: "20px 18px", position: "relative", display: "flex", flexDirection: "column"
      }}>
        {[0,1,2,3,4,5,6].map(i => (
          <div key={i} style={{ position: "absolute", top: "16px", bottom: "16px", left: `${14+i*13}%`, width: "1px", background: `rgba(201,168,76,0.12)` }} />
        ))}
        <textarea
          value={content}
          onChange={(e) => setContent(e.target.value)}
          placeholder="전하께 여쭤옵기 황송하오나..."
          style={{
            flex: 1, position: "relative", zIndex: 1, background: "transparent",
            border: "none", outline: "none", resize: "none",
            fontSize: "14px", color: T.ink, lineHeight: 2.2,
          }}
        />
        <div style={{ position: "absolute", bottom: "12px", right: "14px", fontSize: "10px", color: T.tan }}>{content.length} / 500자</div>
      </div>
      
      <div style={{ padding: "8px 16px 12px", display: "flex", gap: "8px", flexShrink: 0 }}>
        <div style={{ flex: 1, textAlign: "center", padding: "10px", border: "1px solid rgba(201,168,76,0.2)", borderRadius: "8px", fontSize: "10px", color: T.seoTxt, cursor: "pointer" }}>세로쓰기</div>
        <div style={{ flex: 1, textAlign: "center", padding: "10px", border: "1px solid rgba(201,168,76,0.2)", borderRadius: "8px", fontSize: "10px", color: T.seoTxt, cursor: "pointer" }}>지난 서신</div>
      </div>
    </PhoneFrame>
  );
};

/* 3. 서신각 편지 열람 */
export const SeosingakReadPage: React.FC = () => {
  const navigate = useNavigate();
  const mockContent = "그대의 기별을 받고 진중에서 깊이 생각하였소이다. 반대하는 이가 많다 하였으니, 그 심정 충분히 헤아리겠소이다.\n\n나 또한 조정의 의심과 견제 속에서 싸움을 치러야 했사옵니다. 원균의 모함에 백의종군까지 하였으나, 옳다고 믿는 바를 끝내 져버리지 않았사옵니다.\n\n그러하오니 그대도 두려워 마시오. 옳다고 믿는 바를 행하지 않으면 후회만 남는 법이오.";
  
  return (
    <PhoneFrame theme="dark" statusBar={false}>
      <div style={{
        padding: "12px 18px", display: "flex", alignItems: "center", justifyContent: "space-between",
        borderBottom: "1px solid rgba(201,168,76,0.15)", flexShrink: 0,
        height: "64px"
      }}>
        <span onClick={() => navigate(-1)} style={{ fontSize: "12px", color: T.seoTxt, cursor: "pointer" }}>‹ 서신각</span>
        <span style={{ fontSize: "13px", fontWeight: 600, color: T.seoLight }}>이순신 장군의 서신</span>
        <span style={{ fontSize: "12px", color: T.gold, cursor: "pointer" }}>답신</span>
      </div>
      
      <div style={{ flex: 1, padding: "14px 16px", overflowY: "auto" }}>
        <div style={{
          background: "linear-gradient(180deg, #F5F0E8, #EDE7D9)",
          borderRadius: "10px", padding: "22px 18px", border: `1px solid ${T.gold}30`, position: "relative",
        }}>
          <div style={{ position: "absolute", top: 0, left: 0, right: 0, height: "3px", background: `linear-gradient(90deg, transparent, ${T.gold}, transparent)`, borderRadius: "10px 10px 0 0" }} />
          <div style={{ fontSize: "10px", color: T.accent, fontWeight: 600 }}>이순신 장군 올림</div>
          <div style={{ fontSize: "9px", color: T.tan, marginBottom: "14px" }}>임진년 겨울, 한산도 진중에서</div>
          <div style={{ fontSize: "13px", color: T.ink, lineHeight: 2.2, whiteSpace: "pre-wrap" }}>
            {mockContent}
          </div>
        </div>
        
        <div style={{
          marginTop: "12px", padding: "14px 16px",
          background: "rgba(201,168,76,0.05)", borderRadius: "8px", border: `1px solid rgba(201,168,76,0.15)`,
        }}>
          <div style={{ fontSize: "10px", color: T.gold, fontWeight: 600, marginBottom: "6px", letterSpacing: "1px" }}>📜 참조 서찰 (사료 출처)</div>
          <div style={{ fontSize: "11px", color: T.seoTxt, lineHeight: 1.8, marginBottom: "6px" }}>
            난중일기, 정유년 4월 1일 — "맑다. 새벽에 충청수사의 군관이 와서 전하기를..."
          </div>
          <div style={{ fontSize: "11px", color: T.seoTxt, lineHeight: 1.8, paddingTop: "6px", borderTop: "1px solid rgba(201,168,76,0.1)" }}>
            난중일기, 임진년 7월 15일 — "조정의 뜻이 심히 어긋나 가슴이 답답하기 그지없다"
          </div>
          <div style={{ marginTop: "8px", textAlign: "center", padding: "8px", border: "1px solid rgba(201,168,76,0.2)", borderRadius: "6px", fontSize: "10px", color: T.gold, cursor: "pointer" }}>원문 전체 보기</div>
        </div>
      </div>
    </PhoneFrame>
  );
};
