export type SectionId = "shop" | "routine" | "orders" | "brand-insights";

export type EngineMode = "demo" | "live";

export type SentimentLabel = "Positive" | "Neutral/Mixed" | "Negative";

export type IssueCategory =
  | "Product Efficacy"
  | "Texture/Fragrance"
  | "Delivery/Packaging"
  | "Customer Support";

export type ProductCategory =
  | "Serums"
  | "Moisturizers"
  | "Sun Care"
  | "Hair & Scalp";

export interface Product {
  id: string;
  name: string;
  category: ProductCategory;
  priceInr: number;
  size: string;
  keyIngredient: string;
  bestFor: string;
  tagline: string;
  howToUse: string;
  rating: number;
  reviewCount: number;
  inStock: boolean;
}

export interface CartItem {
  product: Product;
  quantity: number;
}

export interface CustomerOrder {
  orderId: string;
  placedAt: string;
  customerName: string;
  city: string;
  paymentMethod: "UPI" | "Cash on Delivery";
  status: "Confirmed" | "Shipped" | "Delivered";
  items: Array<{
    productName: string;
    quantity: number;
    priceInr: number;
  }>;
  totalInr: number;
  reviewedProducts?: string[];
}

export interface ReviewAnalysis {
  sentiment: SentimentLabel;
  sentimentScore: number;
  languageDetected: "English" | "Hinglish" | "Mixed Multilingual";
  primaryCategory: IssueCategory;
  secondaryCategories: string[];
  efficacyNote: string;
  packagingOrDeliveryNote: string;
  keyPhrases: string[];
  actionableFlag: boolean;
  recommendedAction: string;
  summary: string;
}

export interface CustomerReview {
  id: string;
  customerHandle: string;
  productName: string;
  channel: "D2C Store" | "Marketplace" | "Social DM" | "App Review";
  timestamp: string;
  rating: number;
  reviewText: string;
  verifiedBuyer?: boolean;
  analysis: ReviewAnalysis;
}

export type SkinOrHairType =
  | "Oily / Acne-Prone Skin"
  | "Dry / Dehydrated Skin"
  | "Combination / Sensitive Skin"
  | "Fine / Oily Scalp & Frizz-Prone Hair"
  | "Dry Scalp / Hair Fall-Prone";

export type PrimaryConcern =
  | "Acne & Oil Control"
  | "Dullness & Pigmentation"
  | "Hair Fall & Frizz"
  | "Barrier Hydration";

export type ClimateType = "Humid / Monsoon" | "Dry / Air-Conditioned" | "Balanced / Mild";

export interface RoutineProfile {
  skinOrHairType: SkinOrHairType;
  primaryConcern: PrimaryConcern;
  climate: ClimateType;
  budgetInr: number;
}

export interface RoutineStep {
  step: number;
  category: string;
  productName: string;
  activeIngredient: string;
  usageNote: string;
  priceInr: number;
}

export interface SynergyNote {
  title: string;
  severity: "Synergy" | "Caution" | "Climate Tip";
  detail: string;
}

export interface GeneratedRoutine {
  amRoutine: RoutineStep[];
  pmRoutine: RoutineStep[];
  totalEstimatedInr: number;
  climateAdjustment: string;
  synergyAndConflictNotes: SynergyNote[];
}

export interface RoutineChatMessage {
  id: string;
  role: "user" | "assistant";
  content: string;
}

export type TicketPriority = "P1 Urgent" | "P2 High" | "P3 Normal";

export type ReplyTone = "Warm & Empathetic" | "Concise & Direct" | "Hinglish Friendly";

export interface SupportTicket {
  id: string;
  orderId: string;
  customerName: string;
  customerCity: string;
  productName: string;
  channel: "Email" | "WhatsApp" | "Instagram DM";
  receivedAt: string;
  priority: TicketPriority;
  tags: string[];
  subject: string;
  message: string;
  sentimentLabel: SentimentLabel;
  slaMinutesLeft: number;
  status: "Open" | "Draft Ready" | "Sent";
  draftedReply?: string;
  sentReplies?: Array<{
    id: string;
    body: string;
    tone: ReplyTone;
    sentAt: string;
  }>;
}

export interface SkinChatRecommendation {
  reply: string;
  detectedConcerns: string[];
  recommendedProductNames: string[];
  usageTip: string;
}

export interface SkinChatMessage {
  id: string;
  role: "user" | "assistant";
  text: string;
  imagePreviewUrl?: string;
  detectedConcerns?: string[];
  recommendedProductNames?: string[];
  usageTip?: string;
}
