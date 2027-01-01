import type { YoungAsset } from '@/types/management';
export interface Challenge {id:string;user_id:string;title:string;description:string;story:string;question:string;game_url:string;youtube_url:string;cover_url:string;assets:YoungAsset[];starts_at:string;ends_at:string;publish_at:string;status:'draft'|'published'|'scheduled'|'archived';audience:string;rules:string;selection_rules:string;comments_privacy:'private'|'public';allow_attachments:boolean;paused:boolean;allow_early_winners:boolean;announced_at:string|null;gift_design:'ribbon'|'stars'|'image';gift_image:string;sort_order:number;views:number}
export interface ChallengeEntry {id:string;user_id?:string;challenge_id?:string;kind:'answer'|'comment';display_name:string;body:string;assets:YoungAsset[];created_at:string;mine?:boolean;likes?:number;liked?:boolean;eligible?:boolean;hidden?:boolean}
export interface ChallengeGift {id:string;user_id:string;challenge_id:string;name:string;description:string;image_url:string;archived:boolean}
export interface ChallengeWinner {id:string;user_id:string;challenge_id:string;entry_id:string;gift_id:string|null;message:string}
export interface ChallengeResult {id:string;name:string;mine:boolean;message:string;gift_name:string|null;gift_description:string|null;gift_image:string|null}
export interface WorkShare {token:string;enabled:boolean;visibility:'link'|'public'}
export interface SharedWork {title:string;kind:string;description:string;cover_url:string;assets:YoungAsset[]}
