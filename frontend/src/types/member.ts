import type {SubscriptionStatus} from './admin';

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

export interface CreateWeeklyCheckinRequest {
    weekNumber: number;
    weightKg?: number;
    energyLevel: number;
    sleepQuality: number;
    planAdherencePct: number;
    clientNotes?: string;
}

export interface WeeklyCheckinResponse {
    id: string;
    subscriptionId: string;
    weekNumber: number;
    weightKg?: number | null;
    energyLevel: number;
    sleepQuality: number;
    planAdherencePct: number;
    clientNotes?: string | null;
    adminFeedback?: string | null;
    feedbackAt?: string | null;
    createdAt: string;
}

export type MediaCategory = 'PLAN_PROTOCOL' | 'PROGRESS_PHOTO' | 'LAB_EXAM';

export interface PrivateMediaResponse {
    id: string;
    subscriptionId: string;
    category: MediaCategory;
    originalFilename: string;
    contentType: string;
    sizeBytes: number;
    description?: string | null;
    downloadUrl: string;
    createdAt: string;
}
