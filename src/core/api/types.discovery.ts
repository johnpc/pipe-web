import type { RelatedStream } from './types.stream';

export interface ChannelTab {
  name: string;
  data: string;
}
export interface ChannelResponse {
  id: string;
  name: string;
  avatarUrl?: string | null;
  bannerUrl?: string | null;
  description?: string | null;
  subscriberCount?: number;
  verified?: boolean;
  relatedStreams: RelatedStream[];
  nextpage?: string | null;
  tabs?: ChannelTab[];
}
export interface ChannelTabResponse {
  content: RelatedStream[];
  nextpage?: string | null;
}
export interface PlaylistTabItem {
  url: string;
  name: string;
  thumbnail: string;
  videos?: number;
}
export interface PlaylistTabResponse {
  content: PlaylistTabItem[];
  nextpage?: string | null;
}

export interface PlaylistResponse {
  name: string;
  thumbnailUrl?: string | null;
  uploader?: string | null;
  uploaderUrl?: string | null;
  videos?: number;
  relatedStreams: RelatedStream[];
  nextpage?: string | null;
}

export interface Comment {
  commentId: string;
  author: string;
  commentText: string;
  thumbnail?: string | null;
  likeCount?: number;
  commentedTime?: string | null;
  verified?: boolean;
  pinned?: boolean;
  hearted?: boolean;
}
export interface CommentsResponse {
  comments: Comment[];
  disabled?: boolean;
  nextpage?: string | null;
}

export interface SponsorSegment {
  category: string;
  segment: [number, number];
  UUID?: string;
}
