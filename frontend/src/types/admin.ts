export interface CreateSlotRequest {
    startTime: string;
    endTime: string;
    meetingUrl?: string;
}

export interface AvailableSlotResponse {
    id: string;
    startTime: string;
    endTime: string;
}

export interface AuditLogItem {
    id: string;
    actorId?: string;
    actorEmail?: string;
    action: string;
    entityType?: string;
    entityId?: string;
    details?: Record<string, unknown> | string | null;
    ipAddress?: string;
    createdAt: string;
    [key: string]: unknown;
}

export interface PageResponse<T> {
    content: T[];
    totalElements: number;
    totalPages: number;
    number: number;
    size: number;
}

export type SubscriptionStatus =
    | 'PENDING_BOOKING'
    | 'PENDING_ASSESSMENT'
    | 'APPROVED_AWAITING_PAYMENT'
    | 'PAID_AWAITING_KIT'
    | 'ACTIVE'
    | 'EXPIRED'
    | 'CANCELLED';

export interface AdminSubscriptionItemResponse {
    subscriptionId: string;
    userId: string;
    fullName: string;
    email: string;
    phoneWhatsapp?: string;
    selectedPlan: string;
    approvedPlan?: string | null;
    status: SubscriptionStatus;
    approvedPriceBrl?: number | null;
    createdAt: string;
}

export interface ApproveSubscriptionRequest {
    approvedPlan: string;
    approvedPriceBrl: number;
    paymentLink: string;
    adminNotes?: string;
}

export interface ActivateSubscriptionRequest {
    startDate: string;
    durationDays: number;
    kitTrackingCode?: string;
}

export interface AdminCheckinItemResponse {
    id: string;
    subscriptionId: string;
    userId: string;
    memberName: string;
    memberEmail: string;
    approvedPlan: string;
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

export interface CheckinFeedbackRequest {
    adminFeedback: string;
}

