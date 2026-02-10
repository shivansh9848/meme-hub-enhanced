import { HttpInterceptorFn, HttpErrorResponse } from '@angular/common/http';
import { inject } from '@angular/core';
import { Router } from '@angular/router';
import { catchError, throwError } from 'rxjs';
import { ToastService } from '../services/toast.service';
import { AuthService } from '../services/auth.service';

export const errorInterceptor: HttpInterceptorFn = (req, next) => {
    const router = inject(Router);
    const toastService = inject(ToastService);
    const authService = inject(AuthService);

    return next(req).pipe(
        catchError((error: HttpErrorResponse) => {
            console.error('HTTP Error:', {
                url: req.url,
                status: error.status,
                statusText: error.statusText,
                error: error.error,
                message: error.message
            });

            let errorMessage = 'An error occurred';
            const isAuthEndpoint = req.url.includes('/login') || req.url.includes('/register');

            if (error.error instanceof ErrorEvent) {
                // Client-side error
                errorMessage = `Error: ${error.error.message}`;
            } else {
                // Server-side error
                switch (error.status) {
                    case 401:
                        // Only logout if not on auth endpoints
                        if (!isAuthEndpoint) {
                            errorMessage = 'Unauthorized. Please log in again.';
                            authService.logout();
                            router.navigate(['/auth/login']);
                        } else {
                            errorMessage = error.error?.message || 'Invalid email or password';
                        }
                        break;
                    case 403:
                        errorMessage = 'Access denied.';
                        break;
                    case 404:
                        errorMessage = 'Resource not found.';
                        break;
                    case 500:
                        errorMessage = 'Internal server error.';
                        break;
                    default:
                        errorMessage = error.error?.message || error.message || 'Unknown error occurred';
                }
            }

            // Only show toast for non-auth endpoints (auth components handle their own toasts)
            if (!isAuthEndpoint) {
                toastService.error(errorMessage);
            }
            return throwError(() => error);
        })
    );
};
