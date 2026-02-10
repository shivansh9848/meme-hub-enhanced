import { Component, OnInit, OnDestroy } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormBuilder, FormGroup, Validators, ReactiveFormsModule, FormsModule } from '@angular/forms';
import { Router, RouterModule } from '@angular/router';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatSelectModule } from '@angular/material/select';
import { MatIconModule } from '@angular/material/icon';
import { MatAutocompleteModule } from '@angular/material/autocomplete';
import { MatChipsModule } from '@angular/material/chips';
import { PostService } from '../../../../core/services/post.service';
import { DraftService } from '../../../../core/services/draft.service';
import { AuthService } from '../../../../core/services/auth.service';
import { ToastService } from '../../../../core/services/toast.service';
import { CanComponentDeactivate } from '../../../../core/guards/can-deactivate.guard';
import { Observable } from 'rxjs';
import { Mood } from '../../../../core/models/post.model';
import { UiCardComponent } from '../../../../shared/components/ui-card/ui-card.component';
import { UiButtonComponent } from '../../../../shared/components/ui-button/ui-button.component';

@Component({
    selector: 'app-create-post',
    standalone: true,
    imports: [
        CommonModule,
        ReactiveFormsModule,
        FormsModule,
        RouterModule,
        MatFormFieldModule,
        MatInputModule,
        MatSelectModule,
        MatIconModule,
        MatAutocompleteModule,
        MatChipsModule,
        UiCardComponent,
        UiButtonComponent
    ],
    templateUrl: './create-post.component.html',
    styleUrls: ['./create-post.component.scss']
})
export class CreatePostComponent implements OnInit, OnDestroy, CanComponentDeactivate {
    postForm!: FormGroup;
    loading = false;
    isDirty = false;

    moods: { value: Mood; label: string }[] = [
        { value: 'happy', label: '😊 Happy' },
        { value: 'funny', label: '😂 Funny' },
        { value: 'sarcastic', label: '😏 Sarcastic' },
        { value: 'confused', label: '😕 Confused' },
        { value: 'stressed', label: '😰 Stressed' },
        { value: 'tired', label: '😴 Tired' },
        { value: 'nervous', label: '😬 Nervous' },
        { value: 'excited', label: '🤩 Excited' }
    ];

    allTags = [
        'onboarding', 'typescript', 'pov', 'sprint', 'product', 'agile',
        'code-review', 'architecture', 'production', 'debugging', 'incident',
        'meetings', 'standup', 'coffee', 'ascii', 'break', 'documentation',
        'best-practices', 'client', 'feature-request', 'design', 'git',
        'merge', 'version-control', 'deployment', 'friday'
    ];

    selectedTags: string[] = [];
    tagInput = '';

    constructor(
        private fb: FormBuilder,
        private postService: PostService,
        private draftService: DraftService,
        private authService: AuthService,
        private toastService: ToastService,
        private router: Router
    ) { }

    ngOnInit(): void {
        this.initializeForm();
        this.loadDraft();
        this.setupAutoSave();
    }

    ngOnDestroy(): void {
        if (this.isDirty) {
            this.saveDraft();
        }
    }

    initializeForm(): void {
        const currentUser = this.authService.currentUser();
        this.postForm = this.fb.group({
            title: [''],
            body: ['', [Validators.required, this.trimmedValidator]],
            mood: ['funny', Validators.required],
            team: [currentUser?.team || '', Validators.required]
        });

        this.postForm.valueChanges.subscribe(() => {
            this.isDirty = true;
        });
    }

    trimmedValidator(control: any) {
        const value = control.value;
        if (value && value.trim().length === 0) {
            return { trimmed: true };
        }
        return null;
    }

    loadDraft(): void {
        const userId = this.authService.currentUser()?.id;
        if (!userId) return;

        const draft = this.draftService.getNewPostDraft(userId);
        if (draft) {
            this.postForm.patchValue({
                title: draft.title || '',
                body: draft.body || '',
                mood: draft.mood || 'funny',
                team: draft.team || ''
            });
            this.selectedTags = draft.tags || [];
            this.toastService.info('Draft restored');
        }
    }

    saveDraft(): void {
        const userId = this.authService.currentUser()?.id;
        if (!userId) return;

        const draft = {
            ...this.postForm.value,
            tags: this.selectedTags
        };
        this.draftService.saveNewPostDraft(userId, draft);
        this.toastService.success('Draft saved successfully!');
        this.isDirty = false;
    }

    setupAutoSave(): void {
        // Auto-save every 30 seconds
        setInterval(() => {
            if (this.isDirty) {
                this.saveDraft();
            }
        }, 30000);
    }

    addTag(tag: string): void {
        const trimmedTag = tag.trim().toLowerCase();
        if (trimmedTag && !this.selectedTags.includes(trimmedTag)) {
            this.selectedTags.push(trimmedTag);
            this.tagInput = '';
            this.isDirty = true;
        }
    }

    removeTag(tag: string): void {
        const index = this.selectedTags.indexOf(tag);
        if (index >= 0) {
            this.selectedTags.splice(index, 1);
            this.isDirty = true;
        }
    }

    onSubmit(): void {
        if (this.postForm.invalid) {
            this.postForm.markAllAsTouched();
            this.toastService.error('Please fill in all required fields');
            return;
        }

        const userId = this.authService.currentUser()?.id;
        if (!userId) {
            this.toastService.error('You must be logged in to create a post');
            return;
        }

        this.loading = true;
        const postData = {
            ...this.postForm.value,
            body: this.postForm.value.body.trim(),
            tags: this.selectedTags
        };

        this.postService.createPost(postData, userId).subscribe({
            next: (post) => {
                this.isDirty = false;
                this.draftService.clearNewPostDraft(userId);
                this.toastService.success('Post created successfully!');
                this.router.navigate(['/post', post.id]);
            },
            error: () => {
                this.loading = false;
                this.toastService.error('Failed to create post');
            }
        });
    }

    canDeactivate(): Observable<boolean> | Promise<boolean> | boolean {
        if (!this.isDirty) {
            return true;
        }

        return confirm('You have unsaved changes. Do you really want to leave?');
    }

    getErrorMessage(field: string): string {
        const control = this.postForm.get(field);
        if (control?.hasError('required')) {
            return `${field.charAt(0).toUpperCase() + field.slice(1)} is required`;
        }
        if (control?.hasError('trimmed')) {
            return 'Content cannot be empty or only whitespace';
        }
        return '';
    }
}
