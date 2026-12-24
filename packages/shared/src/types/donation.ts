export type CampaignStatus = 'ACTIVE' | 'COMPLETED' | 'CANCELLED';

export interface CampaignCreator {
  id: string;
  firstName: string;
  lastName: string;
  avatarUrl: string | null;
  headline: string | null;
}

export interface CampaignItem {
  id: string;
  title: string;
  description: string;
  goalAmount: number;
  raisedAmount: number;
  donorCount: number;
  imageUrl: string | null;
  status: CampaignStatus;
  endDate: string | null;
  createdAt: string;
  createdBy: CampaignCreator;
}

export interface DonationItem {
  id: string;
  amount: number;
  message: string | null;
  isAnonymous: boolean;
  createdAt: string;
  donor: CampaignCreator | null;
}

export interface CampaignDetail extends CampaignItem {
  donations: DonationItem[];
}
