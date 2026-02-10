import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable, map, catchError, of, forkJoin } from 'rxjs';
import { environment } from '../../../environments/environment';
import { Like, CreateLikeDto } from '../models/like.model';

@Injectable({
  providedIn: 'root'
})
export class LikeService {
  private apiUrl = `${environment.apiUrl}/likes`;

  constructor(private http: HttpClient) {}

  getLikesByPost(postId: number): Observable<Like[]> {
    return this.http.get<Like[]>(`${this.apiUrl}?postId=${postId}`);
  }

  getLikesByUser(userId: number): Observable<Like[]> {
    return this.http.get<Like[]>(`${this.apiUrl}?userId=${userId}`);
  }

  getUserLikeForPost(userId: number, postId: number): Observable<Like | null> {
    return this.http.get<Like[]>(`${this.apiUrl}?userId=${userId}&postId=${postId}`)
      .pipe(
        map(likes => likes.length > 0 ? likes[0] : null),
        catchError(() => of(null))
      );
  }

  toggleLike(userId: number, postId: number): Observable<boolean> {
    return this.getUserLikeForPost(userId, postId).pipe(
      map(existingLike => {
        if (existingLike) {
          // Unlike
          this.http.delete(`${this.apiUrl}/${existingLike.id}`).subscribe();
          return false;
        } else {
          // Like
          const newLike: CreateLikeDto = { userId, postId };
          this.http.post<Like>(this.apiUrl, newLike).subscribe();
          return true;
        }
      })
    );
  }

  likePost(userId: number, postId: number): Observable<Like> {
    const newLike: CreateLikeDto = { userId, postId };
    return this.http.post<Like>(this.apiUrl, newLike);
  }

  unlikePost(likeId: number): Observable<void> {
    return this.http.delete<void>(`${this.apiUrl}/${likeId}`);
  }
}
