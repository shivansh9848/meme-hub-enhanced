export interface Like {
  id: number;
  userId: number;
  postId: number;
}

export interface CreateLikeDto {
  userId: number;
  postId: number;
}
