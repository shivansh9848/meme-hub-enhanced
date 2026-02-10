import { Injectable, signal, computed } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Router } from '@angular/router';
import { Observable, tap, BehaviorSubject } from 'rxjs';
import { environment } from '../../../environments/environment';
import { AuthResponse, LoginRequest, RegisterRequest } from '../models/auth.model';
import { User } from '../models/user.model';

const TOKEN_KEY = 'hashedin_auth_token';
const USER_KEY = 'hashedin_user';

@Injectable({
    providedIn: 'root'
})
export class AuthService {
    private currentUserSubject = new BehaviorSubject<User | null>(this.getUserFromStorage());
    public currentUser$ = this.currentUserSubject.asObservable();

    private currentUserSignal = signal<User | null>(this.getUserFromStorage());
    public currentUser = this.currentUserSignal.asReadonly();

    public isAuthenticated = computed(() => !!this.currentUserSignal());
    public isAdmin = computed(() => this.currentUserSignal()?.role === 'admin');

    constructor(
        private http: HttpClient,
        private router: Router
    ) { }

    login(credentials: LoginRequest): Observable<AuthResponse> {
        return this.http.post<AuthResponse>(`${environment.apiUrl}/login`, credentials)
            .pipe(
                tap(response => this.handleAuthSuccess(response))
            );
    }

    register(data: RegisterRequest): Observable<AuthResponse> {
        const payload = {
            ...data,
            role: 'user',
            avatar: this.generateAvatar(data.name)
        };

        console.log('Registration payload:', payload);
        console.log('Registration endpoint:', `${environment.apiUrl}/register`);

        return this.http.post<AuthResponse>(`${environment.apiUrl}/register`, payload)
            .pipe(
                tap(response => {
                    console.log('Registration response:', response);
                    this.handleAuthSuccess(response);
                })
            );
    }

    logout(): void {
        localStorage.removeItem(TOKEN_KEY);
        localStorage.removeItem(USER_KEY);
        this.currentUserSubject.next(null);
        this.currentUserSignal.set(null);
        this.router.navigate(['/auth/login']);
    }

    getToken(): string | null {
        return localStorage.getItem(TOKEN_KEY);
    }

    private handleAuthSuccess(response: AuthResponse): void {
        localStorage.setItem(TOKEN_KEY, response.accessToken);
        localStorage.setItem(USER_KEY, JSON.stringify(response.user));
        this.currentUserSubject.next(response.user);
        this.currentUserSignal.set(response.user);
    }

    private getUserFromStorage(): User | null {
        const userJson = localStorage.getItem(USER_KEY);
        if (userJson) {
            try {
                return JSON.parse(userJson);
            } catch {
                return null;
            }
        }
        return null;
    }

    private generateAvatar(name: string): string {
        const parts = name.split(' ');
        if (parts.length >= 2) {
            return `${parts[0][0]}${parts[1][0]}`.toUpperCase();
        }
        return name.substring(0, 2).toUpperCase();
    }
}
