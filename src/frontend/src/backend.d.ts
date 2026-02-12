import type { Principal } from "@icp-sdk/core/principal";
export interface Some<T> {
    __kind__: "Some";
    value: T;
}
export interface None {
    __kind__: "None";
}
export type Option<T> = Some<T> | None;
export interface AnalysisResult {
    assessment: string;
    metadata: string;
    expectedLifespan: number;
    imageId: string;
}
export interface UserProfile {
    name: string;
}
export interface Feedback {
    submittedBy: Principal;
    feedback: string;
}
export enum UserRole {
    admin = "admin",
    user = "user",
    guest = "guest"
}
export interface backendInterface {
    assignCallerUserRole(user: Principal, role: UserRole): Promise<void>;
    getAllFeedback(): Promise<Array<[Principal, Feedback]>>;
    getAnalysesForUser(user: Principal): Promise<Array<AnalysisResult>>;
    getCallerUserProfile(): Promise<UserProfile | null>;
    getCallerUserRole(): Promise<UserRole>;
    getUserAnalyses(): Promise<Array<AnalysisResult>>;
    getUserProfile(user: Principal): Promise<UserProfile | null>;
    isCallerAdmin(): Promise<boolean>;
    requestChange(feedback: string): Promise<void>;
    saveAnalysis(result: AnalysisResult): Promise<void>;
    saveCallerUserProfile(profile: UserProfile): Promise<void>;
}
