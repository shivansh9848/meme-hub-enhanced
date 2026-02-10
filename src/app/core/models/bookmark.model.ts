export interface Bookmark {
  id: number;
  userId: number;
  postId: number;
}

export interface CreateBookmarkDto {
  userId: number;
  postId: number;
}
