import type { Principal } from "@icp-sdk/core/principal";
export interface Some<T> {
    __kind__: "Some";
    value: T;
}
export interface None {
    __kind__: "None";
}
export type Option<T> = Some<T> | None;
export interface Player {
    id: bigint;
    name: string;
    role: PlayerRole;
    credit: bigint;
}
export interface UserEntry {
    id: bigint;
    playerIds: Array<bigint>;
    contestId: bigint;
    user: Principal;
    score: bigint;
    matchId: bigint;
}
export interface Contest {
    id: bigint;
    matchId: bigint;
    entryFee: bigint;
    prizePool: bigint;
}
export interface Match {
    id: bigint;
    startTime: bigint;
    status: MatchStatus;
    team1: string;
    team2: string;
}
export interface UserProfile {
    name: string;
}
export enum MatchStatus {
    upcoming = "upcoming",
    live = "live",
    completed = "completed"
}
export enum PlayerRole {
    bowler = "bowler",
    allrounder = "allrounder",
    wicketkeeper = "wicketkeeper",
    batsman = "batsman"
}
export enum UserRole {
    admin = "admin",
    user = "user",
    guest = "guest"
}
export interface backendInterface {
    assignCallerUserRole(user: Principal, role: UserRole): Promise<void>;
    createDemoData(): Promise<void>;
    getAdminLeaderboard(contestId: bigint): Promise<Array<UserEntry>>;
    getCallerUserProfile(): Promise<UserProfile | null>;
    getCallerUserRole(): Promise<UserRole>;
    getContestsByMatch(matchId: bigint): Promise<Array<Contest>>;
    getLeaderboard(contestId: bigint): Promise<Array<UserEntry>>;
    getMatches(): Promise<Array<Match>>;
    getPlayers(): Promise<Array<Player>>;
    getUserEntries(): Promise<Array<UserEntry>>;
    getUserProfile(user: Principal): Promise<UserProfile | null>;
    isCallerAdmin(): Promise<boolean>;
    saveCallerUserProfile(profile: UserProfile): Promise<void>;
    submitMatchResults(matchId: bigint, playerScores: Array<[bigint, bigint]>): Promise<void>;
    submitTeam(contestId: bigint, playerIds: Array<bigint>): Promise<void>;
}
