import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable, map, catchError, of } from 'rxjs';
import { environment } from '../../../environments/environment';
import { Bookmark, CreateBookmarkDto } from '../models/bookmark.model';

@Injectable({
  providedIn: 'root'
})
export class BookmarkService {
  private apiUrl = `${environment.apiUrl}/bookmarks`;

  constructor(private http: HttpClient) {}

  getBookmarksByUser(userId: number): Observable<Bookmark[]> {
    return this.http.get<Bookmark[]>(`${this.apiUrl}?userId=${userId}`);
  }

  getUserBookmarkForPost(userId: number, postId: number): Observable<Bookmark | null> {
    return this.http.get<Bookmark[]>(`${this.apiUrl}?userId=${userId}&postId=${postId}`)
      .pipe(
        map(bookmarks => bookmarks.length > 0 ? bookmarks[0] : null),
        catchError(() => of(null))
      );
  }

  toggleBookmark(userId: number, postId: number): Observable<boolean> {
    return this.getUserBookmarkForPost(userId, postId).pipe(
      map(existingBookmark => {
        if (existingBookmark) {
          // Remove bookmark
          this.http.delete(`${this.apiUrl}/${existingBookmark.id}`).subscribe();
          return false;
        } else {
          // Add bookmark
          const newBookmark: CreateBookmarkDto = { userId, postId };
          this.http.post<Bookmark>(this.apiUrl, newBookmark).subscribe();
          return true;
        }
      })
    );
  }

  bookmarkPost(userId: number, postId: number): Observable<Bookmark> {
    const newBookmark: CreateBookmarkDto = { userId, postId };
    return this.http.post<Bookmark>(this.apiUrl, newBookmark);
  }

  removeBookmark(bookmarkId: number): Observable<void> {
    return this.http.delete<void>(`${this.apiUrl}/${bookmarkId}`);
  }
}
