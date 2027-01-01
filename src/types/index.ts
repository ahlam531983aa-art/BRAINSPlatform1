export type Language = "ar" | "en" | "fr" | "de" | "ur" | "hi";
export type Theme = "light" | "dark";
export type UserRole =
  | "platform_owner"
  | "president"
  | "admin"
  | "researcher"
  | "inventor"
  | "member"
  | "trainer"
  | "judge"
  | "committee_head"
  | "guest";

export type MembershipType =
  | "visitor"
  | "student"
  | "researcher"
  | "inventor"
  | "academic"
  | "institutional"
  | "honorary"
  | "supporting";

export type MembershipStatus =
  | "active"
  | "pending"
  | "expired"
  | "suspended"
  | "rejected";

export type ResearchStatus =
  | "draft"
  | "submitted"
  | "under_review"
  | "revision_required"
  | "approved"
  | "published"
  | "rejected";

export type InventionStage =
  | "idea"
  | "initial_review"
  | "technical_evaluation"
  | "feasibility"
  | "prototype"
  | "testing"
  | "patent"
  | "marketing"
  | "investment"
  | "production";

export type EventType =
  | "conference"
  | "seminar"
  | "workshop"
  | "exhibition"
  | "hackathon"
  | "competition"
  | "meeting"
  | "forum";

export type EventStatus = "upcoming" | "ongoing" | "completed" | "cancelled";

export interface User {
  id: string;
  fullNameAr: string;
  fullNameEn: string;
  username: string;
  email: string;
  phone: string;
  role: UserRole;
  avatar?: string;
  isActive: boolean;
  createdAt: string;
  lastLoginAt?: string;
  membershipType?: MembershipType;
  membershipStatus?: MembershipStatus;
  membershipNumber?: string;
  membershipExpiry?: string;
  twoFactorEnabled?: boolean;
}

export interface SystemSetup {
  isSetupComplete: boolean;
  platformOwner?: User;
}

export interface Researcher {
  id: string;
  userId: string;
  name: string;
  nameEn: string;
  title: string;
  institution: string;
  specialization: string;
  researchFields: string[];
  publications: number;
  citations: number;
  projects: number;
  orcid?: string;
  googleScholar?: string;
  researchGate?: string;
  avatar?: string;
  status: "active" | "inactive";
  joinedAt: string;
}

export interface Inventor {
  id: string;
  userId: string;
  name: string;
  nameEn: string;
  specialization: string;
  inventions: number;
  patents: number;
  fundedProjects: number;
  stage: InventionStage;
  status: "active" | "inactive";
  avatar?: string;
  joinedAt: string;
}

export interface Invention {
  id: string;
  title: string;
  titleEn: string;
  inventorId: string;
  inventorName: string;
  field: string;
  description: string;
  stage: InventionStage;
  submittedAt: string;
  updatedAt: string;
  status: "active" | "archived";
  hasPatent: boolean;
  patentNumber?: string;
}

export interface ResearchProject {
  id: string;
  title: string;
  titleEn: string;
  leadResearcher: string;
  field: string;
  status: ResearchStatus;
  team: number;
  startDate: string;
  endDate?: string;
  progress: number;
  budget?: number;
}

export interface Event {
  id: string;
  titleAr: string;
  titleEn: string;
  type: EventType;
  status: EventStatus;
  date: string;
  endDate?: string;
  location: string;
  capacity: number;
  registered: number;
  attended?: number;
  fee: number;
  imageUrl?: string;
  description: string;
  speakers?: string[];
  tags?: string[];
}

export interface Course {
  id: string;
  titleAr: string;
  titleEn: string;
  type: "online" | "offline" | "hybrid";
  instructor: string;
  duration: string;
  lessons: number;
  enrolled: number;
  capacity: number;
  fee: number;
  level: "beginner" | "intermediate" | "advanced";
  status: "active" | "upcoming" | "completed";
  startDate: string;
  category: string;
  rating: number;
  completionRate: number;
  imageUrl?: string;
}

export interface Award {
  id: string;
  nameAr: string;
  nameEn: string;
  category: string;
  cycle: string;
  status: "open" | "closed" | "judging" | "announced";
  applications: number;
  deadline: string;
  prize: string;
  description: string;
}

export interface Committee {
  id: string;
  nameAr: string;
  nameEn: string;
  type: string;
  head: string;
  members: number;
  status: "active" | "inactive";
  formedAt: string;
  mandate?: string;
  meetingsCount: number;
  decisionsCount: number;
}

export interface LibraryItem {
  id: string;
  titleAr: string;
  titleEn: string;
  type: "book" | "research" | "journal" | "video" | "document" | "thesis";
  author: string;
  year: string;
  language: Language;
  downloads: number;
  views: number;
  field: string;
  access: "public" | "members" | "researchers";
  fileSize?: string;
  thumbnail?: string;
}

export interface Notification {
  id: string;
  titleAr: string;
  titleEn: string;
  messageAr: string;
  messageEn: string;
  type: "info" | "success" | "warning" | "error";
  isRead: boolean;
  createdAt: string;
  link?: string;
}

export interface DashboardStats {
  totalMembers: number;
  activeResearchers: number;
  activeInventors: number;
  totalResearches: number;
  totalInventions: number;
  totalPatents: number;
  upcomingEvents: number;
  activeCourses: number;
  openAwards: number;
  activeCommittees: number;
  libraryItems: number;
  aiUsageCount: number;
  monthlyGrowth: number;
  pendingApplications: number;
}
