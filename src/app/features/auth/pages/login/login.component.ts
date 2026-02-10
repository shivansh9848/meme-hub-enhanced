import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ReactiveFormsModule, FormBuilder, FormGroup, Validators } from '@angular/forms';
import { Router, RouterModule, ActivatedRoute } from '@angular/router';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatIconModule } from '@angular/material/icon';
import { MatButtonModule } from '@angular/material/button';
import { AuthService } from '../../../../core/services/auth.service';
import { ToastService } from '../../../../core/services/toast.service';
import { UiCardComponent } from '../../../../shared/components/ui-card/ui-card.component';
import { UiButtonComponent } from '../../../../shared/components/ui-button/ui-button.component';

@Component({
    selector: 'app-login',
    standalone: true,
    imports: [
        CommonModule,
        ReactiveFormsModule,
        RouterModule,
        MatFormFieldModule,
        MatInputModule,
        MatIconModule,
        MatButtonModule,
        UiCardComponent,
        UiButtonComponent
    ],
    templateUrl: './login.component.html',
    styleUrls: ['./login.component.scss']
})
export class LoginComponent implements OnInit {
    loginForm!: FormGroup;
    loading = false;
    hidePassword = true;
    returnUrl = '/feed';

    constructor(
        private fb: FormBuilder,
        private authService: AuthService,
        private router: Router,
        private route: ActivatedRoute,
        private toastService: ToastService
    ) { }

    ngOnInit(): void {
        // Get return URL from route parameters or default to '/feed'
        this.returnUrl = this.route.snapshot.queryParams['returnUrl'] || '/feed';

        // Redirect if already logged in
        if (this.authService.isAuthenticated()) {
            this.router.navigate([this.returnUrl]);
        }

        this.loginForm = this.fb.group({
            email: ['', [Validators.required, Validators.email]],
            password: ['', [Validators.required, Validators.minLength(6)]]
        });
    }

    onSubmit(): void {
        if (this.loginForm.invalid) {
            this.loginForm.markAllAsTouched();
            return;
        }

        this.loading = true;
        this.authService.login(this.loginForm.value).subscribe({
            next: () => {
                this.loading = false;
                this.toastService.success('Login successful!');
                this.router.navigate([this.returnUrl]);
            },
            error: (error) => {
                this.loading = false;
                const errorMessage = error.error?.message || 'Invalid credentials';
                this.toastService.error(errorMessage);
            }
        });
    }

    getErrorMessage(field: string): string {
        const control = this.loginForm.get(field);
        if (control?.hasError('required')) {
            return `${field.charAt(0).toUpperCase() + field.slice(1)} is required`;
        }
        if (control?.hasError('email')) {
            return 'Please enter a valid email';
        }
        if (control?.hasError('minlength')) {
            return 'Password must be at least 6 characters';
        }
        return '';
    }
}
