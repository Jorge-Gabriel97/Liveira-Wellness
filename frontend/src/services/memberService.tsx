import { api } from './api';
import type { AvailableSlotResponse } from '../types/admin';
import type {
    BookConsultationRequest,
    BookingResponse,
    SubscriptionSummaryResponse,
} from '../types/member';

export const memberService = {
    async getMySubscription(): Promise<SubscriptionSummaryResponse> {
        const { data } = await api.get<SubscriptionSummaryResponse>('/subscriptions/me');
        return data;
    },

    async listAvailableSlots(): Promise<AvailableSlotResponse[]> {
        const { data } = await api.get<AvailableSlotResponse[]>('/consultations/slots/available');
        return data;
    },

    async bookConsultation(payload: BookConsultationRequest): Promise<BookingResponse> {
        const { data } = await api.post<BookingResponse>('/consultations/book', payload);
        return data;
    },

    async getMyBooking(): Promise<BookingResponse | null> {
        try {
            const { data } = await api.get<BookingResponse>('/consultations/me');
            return data;
        } catch (err: unknown) {
            const status = (err as { response?: { status?: number } })?.response?.status;
            if (status === 404) return null;
            throw err;
        }
    },
};
