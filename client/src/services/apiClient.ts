import axios from 'axios';

export const apiClient = axios.create({
  baseURL: '/api/v1',
  headers: {
    'Content-Type': 'application/json',
  },
});

// Mock user session or tokens can be intercepted here
apiClient.interceptors.request.use((config) => {
  // const token = localStorage.getItem('access_token');
  // if (token) config.headers.Authorization = `Bearer ${token}`;
  return config;
});

export const inyeonApi = {
  bloom: async (worryText: string) => {
    const response = await apiClient.post('/inyeon/bloom', { worry_text: worryText });
    return response.data;
  }
};

export const seosingakApi = {
  send: async (characterId: string, content: string) => {
    const response = await apiClient.post('/seosingak/send', {
      character_id: characterId,
      content
    });
    return response.data;
  },
  getInbox: async (characterId: string) => {
    // 백엔드 명세에 따라 실제로는 GET /seosingak/inbox?character_id=... 와 같은 형태가 됨.
    // 임시로 Blueprint 렌더링용 데이터를 쓰거나 백엔드 기능에 맞춰 붙임.
    const response = await apiClient.get(`/seosingak/inbox`, { params: { character_id: characterId } });
    return response.data;
  },
  openLetter: async (letterId: string) => {
    const response = await apiClient.post(`/seosingak/open/${letterId}`);
    return response.data;
  }
};
