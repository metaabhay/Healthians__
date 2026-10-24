import axios, { AxiosInstance, AxiosError } from 'axios';

const API_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:3001/api/v1';

class ApiClient {
  private client: AxiosInstance;

  constructor() {
    this.client = axios.create({
      baseURL: API_URL,
      headers: { 'Content-Type': 'application/json' },
      timeout: 30000,
    });

    this.client.interceptors.request.use((config) => {
      const token = typeof window !== 'undefined' ? localStorage.getItem('auth_token') : null;
      if (token) config.headers.Authorization = `Bearer ${token}`;
      return config;
    });

    this.client.interceptors.response.use(
      (response) => response,
      (error: AxiosError) => {
        if (error.response?.status === 401) {
          if (typeof window !== 'undefined') {
            localStorage.removeItem('auth_token');
            localStorage.removeItem('auth_user');
            window.location.href = '/login';
          }
        }
        return Promise.reject(error);
      }
    );
  }

  async getPackages(filters?: { category?: string; lifeStage?: string; gender?: string }) {
    const params = new URLSearchParams();
    if (filters?.category) params.append('category', filters.category);
    if (filters?.lifeStage) params.append('lifeStage', filters.lifeStage);
    if (filters?.gender) params.append('gender', filters.gender);
    const { data } = await this.client.get(`/packages?${params}`);
    return data;
  }

  async getPackage(code: string) {
    const { data } = await this.client.get(`/packages/${code}`);
    return data;
  }

  async getRecommendedPackages(profileId: string) {
    const { data } = await this.client.get(`/packages/recommended`, { params: { profileId } });
    return data;
  }

  async getWomensHealthPackages() {
    const { data } = await this.client.get('/packages/womens-health');
    return data;
  }

  async createBooking(data: { packageCode: string; preferredDate?: string; preferredTimeSlot?: string; addressId?: string; notes?: string }) {
    const { data: response } = await this.client.post('/bookings', data);
    return response;
  }

  async getBooking(id: string) {
    const { data } = await this.client.get(`/bookings/${id}`);
    return data;
  }

  async cancelBooking(id: string) {
    const { data } = await this.client.post(`/bookings/${id}/cancel`);
    return data;
  }

  async rescheduleBooking(data: { bookingId: string; newDate: string; newTimeSlot: string }) {
    const { data: response } = await this.client.post(`/bookings/${data.bookingId}/reschedule`, {
      newDate: data.newDate,
      newTimeSlot: data.newTimeSlot,
    });
    return response;
  }

  async calculateCycleDay(data: { lastMenstrualDate: string; cycleLength?: number }) {
    const { data: response } = await this.client.post('/bookings/calculate-cycle-day', data);
    return response;
  }

  async getOptimalSlots(packageCode: string) {
    const { data } = await this.client.get(`/bookings/optimal-slots/${packageCode}`);
    return data;
  }

  async getLabInterpretation(bookingId: string) {
    const { data } = await this.client.get(`/reports/${bookingId}/interpretation`);
    return data;
  }

  async getReport(bookingId: string) {
    const { data } = await this.client.get(`/reports/${bookingId}`);
    return data;
  }

  async downloadReport(bookingId: string) {
    const { data } = await this.client.get(`/reports/${bookingId}/download`, { responseType: 'blob' });
    return data;
  }

  async getHealthProfile() {
    const { data } = await this.client.get('/health-profile');
    return data;
  }

  async updateHealthProfile(data: any) {
    const { data: response } = await this.client.post('/health-profile', data);
    return response;
  }

  async lifeStageWizard(data: any) {
    const { data: response } = await this.client.post('/health-profile/wizard', data);
    return response;
  }
}

export const api = new ApiClient();