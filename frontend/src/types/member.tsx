import type { SubscriptionStatus } from './admin';

export interface SubscriptionSummaryResponse {
    id: string;
    selectedPlan: string;
    approvedPlan?: string | null;
    mainGoal?: string | null;
    status: SubscriptionStatus;
    approvedPriceBrl?: number | null;
    paymentLink?: string | null;
    kitTrackingCode?: string | null;
    startDate?: string | null;
    endDate?: string | null;
    createdAt: string;
}

export interface BookConsultationRequest {
    slotId: string;
    clientNotes?: string;
}

export interface BookingResponse {
    bookingId: string;
    status: string;
    startTime: string;
    endTime: string;
    meetingUrl?: string | null;
    clientNotes?: string | null;
    bookedAt: string;
}
