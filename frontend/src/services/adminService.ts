import {api} from './api';
import type {
    ActivateSubscriptionRequest,
    AdminCheckinItemResponse,
    AdminSubscriptionItemResponse,
    ApproveSubscriptionRequest,
    AuditLogItem,
    AvailableSlotResponse,
    CheckinFeedbackRequest,
    CreateSlotRequest,
    PageResponse,
    SubscriptionStatus,
} from '../types/admin';

export const adminService = {
    async listAvailableSlots(): Promise<AvailableSlotResponse[]> {
        const {data} = await api.get<AvailableSlotResponse[]>('/consultations/slots/available');
        return data;
    },

    async createConsultationSlot(payload: CreateSlotRequest): Promise<AvailableSlotResponse> {
        const {data} = await api.post<AvailableSlotResponse>('/admin/consultations/slots', payload);
        return data;
    },

    async listAuditLogs(params: {
        action?: string;
        page?: number;
        size?: number;
    }): Promise<PageResponse<AuditLogItem>> {
        const query: Record<string, string | number> = {
            page: params.page ?? 0,
            size: params.size ?? 15,
        };
        if (params.action && params.action.trim()) {
            query.action = params.action.trim();
        }
        const {data} = await api.get<PageResponse<AuditLogItem>>('/admin/audit-logs', {
            params: query,
        });
        return data;
    },

    async listSubscriptions(status?: SubscriptionStatus): Promise<AdminSubscriptionItemResponse[]> {
        const {data} = await api.get<AdminSubscriptionItemResponse[]>('/admin/subscriptions', {
            params: status ? {status} : undefined,
        });
        return data;
    },

    async approveSubscription(subscriptionId: string, payload: ApproveSubscriptionRequest) {
        const {data} = await api.patch(
            `/admin/subscriptions/${subscriptionId}/approve`,
            payload
        );
        return data;
    },

    async activateSubscription(subscriptionId: string, payload: ActivateSubscriptionRequest) {
        const {data} = await api.patch(
            `/admin/subscriptions/${subscriptionId}/activate`,
            payload
        );
        return data;
    },

    async listCheckins(onlyPending = false): Promise<AdminCheckinItemResponse[]> {
        const {data} = await api.get<AdminCheckinItemResponse[]>('/admin/checkins', {
            params: {onlyPending},
        });
        return data;
    },

    async respondCheckinFeedback(
        checkinId: string,
        payload: CheckinFeedbackRequest
    ): Promise<AdminCheckinItemResponse> {
        const {data} = await api.patch<AdminCheckinItemResponse>(
            `/admin/checkins/${checkinId}/feedback`,
            payload
        );
        return data;
    },
    async listSubscriptionMedia(subscriptionId: string): Promise<PrivateMediaResponse[]> {
        const {data} = await api.get<PrivateMediaResponse[]>(
            `/subscriptions/${subscriptionId}/media`
        );
        return data;
    },

};
