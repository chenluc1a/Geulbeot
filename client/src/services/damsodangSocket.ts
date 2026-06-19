export type WSMessage = {
  type: 'token' | 'sources' | 'error' | 'done';
  data?: any;
  message?: string;
  session_id?: string;
};

export class DamsodangSocket {
  private ws: WebSocket | null = null;
  private characterId: string;
  private onMessage: (msg: WSMessage) => void;
  private onDisconnect: () => void;

  constructor(
    characterId: string, 
    onMessage: (msg: WSMessage) => void,
    onDisconnect: () => void
  ) {
    this.characterId = characterId;
    this.onMessage = onMessage;
    this.onDisconnect = onDisconnect;
    
    const protocol = window.location.protocol === 'https:' ? 'wss:' : 'ws:';
    // Vite proxy '/ws' -> localhost:8001/ws
    const url = `${protocol}//${window.location.host}/ws/damsodang/stream`;
    
    this.ws = new WebSocket(url);
    
    this.ws.onmessage = (event) => {
      try {
        const msg = JSON.parse(event.data) as WSMessage;
        this.onMessage(msg);
      } catch (e) {
        console.error('Failed to parse WS message', e);
      }
    };
    
    this.ws.onclose = () => {
      this.onDisconnect();
    };
  }

  sendMessage(content: string) {
    if (this.ws && this.ws.readyState === WebSocket.OPEN) {
      this.ws.send(JSON.stringify({ 
        character_id: this.characterId,
        content 
      }));
    } else {
      console.error('WebSocket is not open.');
    }
  }

  disconnect() {
    if (this.ws) {
      this.ws.close();
      this.ws = null;
    }
  }
}
