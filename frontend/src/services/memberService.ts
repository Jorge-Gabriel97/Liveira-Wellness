import {api} from './api';
import type {AvailableSlotResponse} from '../types/admin';
import type {
    BookConsultationRequest,
    BookingResponse,
    CreateWeeklyCheckinRequest, MediaCategory, PrivateMediaResponse,
    SubscriptionSummaryResponse,
    WeeklyCheckinResponse,
} from '../types/member';

export const memberService = {
    async getMySubscription(): Promise<SubscriptionSummaryResponse> {
        const {data} = await api.get<SubscriptionSummaryResponse>('/subscriptions/me');
        return data;
    },

    async listAvailableSlots(): Promise<AvailableSlotResponse[]> {
        const {data} = await api.get<AvailableSlotResponse[]>('/consultations/slots/available');
        return data;
    },

    async bookConsultation(payload: BookConsultationRequest): Promise<BookingResponse> {
        const {data} = await api.post<BookingResponse>('/consultations/book', payload);
        return data;
    },

    async getMyBooking(): Promise<BookingResponse | null> {
        try {
            const {data} = await api.get<BookingResponse>('/consultations/me');
            return data;
        } catch (err: unknown) {
            const status = (err as { response?: { status?: number } })?.response?.status;
            if (status === 404) return null;
            throw err;
        }
    },

    async listMyCheckins(): Promise<WeeklyCheckinResponse[]> {
        const {data} = await api.get<WeeklyCheckinResponse[]>('/checkins/me');
        return data;
    },

    async submitCheckin(payload: CreateWeeklyCheckinRequest): Promise<WeeklyCheckinResponse> {
        const {data} = await api.post<WeeklyCheckinResponse>('/checkins', payload);
        return data;
    },
    async listMyMedia(subscriptionId: string): Promise<PrivateMediaResponse[]> {
        const {data} = await api.get<PrivateMediaResponse[]>(
            `/subscriptions/${subscriptionId}/media`
        );
        return data;
    },

    async uploadMyMedia(
        subscriptionId: string,
        file: File,
        category: MediaCategory = 'PROGRESS_PHOTO',
        description?: string
    ): Promise<PrivateMediaResponse> {
        const formData = new FormData();
        formData.append('file', file);

        const {data} = await api.post<PrivateMediaResponse>(
            `/subscriptions/${subscriptionId}/media`,
            formData,
            {
                params: {
                    category,
                    ...(description?.trim() ? {description: description.trim()} : {}),
                },
                headers: {'Content-Type': 'multipart/form-data'},
            }
        );
        return data;
    },

}

