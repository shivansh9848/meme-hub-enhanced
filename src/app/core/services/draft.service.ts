import { Injectable } from '@angular/core';
import { CreatePostDto, UpdatePostDto } from '../models/post.model';

type DraftData = Partial<CreatePostDto | UpdatePostDto>;

@Injectable({
  providedIn: 'root'
})
export class DraftService {
  private readonly DRAFT_PREFIX = 'draft';

  getNewPostDraft(userId: number): DraftData | null {
    const key = this.getNewPostKey(userId);
    return this.getDraft(key);
  }

  saveNewPostDraft(userId: number, draft: DraftData): void {
    const key = this.getNewPostKey(userId);
    this.saveDraft(key, draft);
  }

  clearNewPostDraft(userId: number): void {
    const key = this.getNewPostKey(userId);
    this.clearDraft(key);
  }

  getEditPostDraft(userId: number, postId: number): DraftData | null {
    const key = this.getEditPostKey(userId, postId);
    return this.getDraft(key);
  }

  saveEditPostDraft(userId: number, postId: number, draft: DraftData): void {
    const key = this.getEditPostKey(userId, postId);
    this.saveDraft(key, draft);
  }

  clearEditPostDraft(userId: number, postId: number): void {
    const key = this.getEditPostKey(userId, postId);
    this.clearDraft(key);
  }

  private getNewPostKey(userId: number): string {
    return `${this.DRAFT_PREFIX}:${userId}:new`;
  }

  private getEditPostKey(userId: number, postId: number): string {
    return `${this.DRAFT_PREFIX}:${userId}:post:${postId}`;
  }

  private getDraft(key: string): DraftData | null {
    const data = localStorage.getItem(key);
    if (data) {
      try {
        return JSON.parse(data);
      } catch {
        return null;
      }
    }
    return null;
  }

  private saveDraft(key: string, draft: DraftData): void {
    localStorage.setItem(key, JSON.stringify(draft));
  }

  private clearDraft(key: string): void {
    localStorage.removeItem(key);
  }
}
