const BASE_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:8000';
const ML_BASE_URL = process.env.NEXT_PUBLIC_ML_URL || 'http://localhost:8001';

export interface DetectItem {
  food_name: string;
  estimated_cal: number;
  protein: number;
  fat: number;
  carb: number;
}

export interface DetectResponse {
  detections: Array<{
    label: string;
    confidence: number;
    bbox: [number, number, number, number];
    area_ratio: number;
  }>;
  nutrition_summary: DetectItem[];
}

export interface MlRecommendItem {
  food_id: string;
  name: string;
  calories_per_person: number;
  protein: number;
  fat: number;
  carb: number;
  cook_time_minutes?: number | null;
  cook_time_label?: string | null;
  image_url?: string | null;
  score?: number | null;
}

export interface MlRecommendResponse {
  recommendations: MlRecommendItem[];
}

export interface CoachUserContext {
  name: string;
  goal: 'lose_weight' | 'gain_muscle' | 'maintain';
  daily_cal_target: number;
  daily_remaining_cal: number;
  today_meals: Array<{ name: string; calories: number; protein: number }>;
  streak: number;
  allergies: string[];
}

export interface CoachChatResponse {
  reply: string;
  session_id: string;
}

async function fetchWrapper<T>(endpoint: string, options: RequestInit = {}): Promise<T> {
  const url = `${BASE_URL}${endpoint}`;
  try {
    const response = await fetch(url, {
      ...options,
      headers: {
        'Content-Type': 'application/json',
        ...options.headers,
      },
    });

    if (!response.ok) {
      throw new Error(`API error: ${response.status} ${response.statusText}`);
    }

    if (response.status === 204) {
      return {} as T;
    }

    // Attempt to parse JSON; fallback if response is empty
    const text = await response.text();
    return text ? JSON.parse(text) : ({} as T);
  } catch (error) {
    throw error;
  }
}

async function mlFetchWrapper<T>(endpoint: string, options: RequestInit = {}): Promise<T> {
  const url = `${ML_BASE_URL}${endpoint}`;
  const hasContentType = options.headers && 'Content-Type' in (options.headers as Record<string, string>);

  const response = await fetch(url, {
    ...options,
    headers: {
      ...(hasContentType ? {} : { 'Content-Type': 'application/json' }),
      ...(options.headers || {}),
    },
  });

  if (!response.ok) {
    throw new Error(`ML API error: ${response.status} ${response.statusText}`);
  }

  if (response.status === 204) {
    return {} as T;
  }
  const text = await response.text();
  return text ? (JSON.parse(text) as T) : ({} as T);
}

export const apiClient = {
  get: <T>(endpoint: string, options?: RequestInit) => 
    fetchWrapper<T>(endpoint, { ...options, method: 'GET' }),
  post: <T>(endpoint: string, body: any, options?: RequestInit) => 
    fetchWrapper<T>(endpoint, { ...options, method: 'POST', body: JSON.stringify(body) }),
  patch: <T>(endpoint: string, body: any, options?: RequestInit) => 
    fetchWrapper<T>(endpoint, { ...options, method: 'PATCH', body: JSON.stringify(body) }),
  delete: <T>(endpoint: string, options?: RequestInit) => 
    fetchWrapper<T>(endpoint, { ...options, method: 'DELETE' }),
};

export const mlApiClient = {
  health: () => mlFetchWrapper<{ status: string; models_loaded: boolean }>('/health', { method: 'GET' }),
  detect: async (file: File) => {
    const form = new FormData();
    form.append('image', file);
    const response = await fetch(`${ML_BASE_URL}/detect`, {
      method: 'POST',
      body: form,
    });
    if (!response.ok) {
      throw new Error(`ML API error: ${response.status} ${response.statusText}`);
    }
    return (await response.json()) as DetectResponse;
  },
  recommend: (payload: {
    goal: string;
    max_cal: number;
    meal_type: string;
    allergies: string[];
    max_cook_time?: number;
    recently_eaten: string[];
    top_k: number;
  }) => mlFetchWrapper<MlRecommendResponse>('/recommend', {
    method: 'POST',
    body: JSON.stringify(payload),
  }),
  chat: (payload: { user_id: string; message: string; user_context: CoachUserContext }) =>
    mlFetchWrapper<CoachChatResponse>('/coach/chat', {
      method: 'POST',
      body: JSON.stringify(payload),
    }),
};
