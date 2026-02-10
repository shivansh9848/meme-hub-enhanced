import { Component, OnInit, OnDestroy } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormBuilder, FormGroup, Validators, ReactiveFormsModule, FormsModule } from '@angular/forms';
import { Router, ActivatedRoute, RouterModule } from '@angular/router';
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
import { UiLoadingComponent } from '../../../../shared/components/ui-loading/ui-loading.component';

@Component({
    selector: 'app-edit-post',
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
        UiButtonComponent,
        UiLoadingComponent
    ],
    templateUrl: './edit-post.component.html',
    styleUrls: ['./edit-post.component.scss']
})
export class EditPostComponent implements OnInit, OnDestroy, CanComponentDeactivate {
    postForm!: FormGroup;
    loading = false;
    isDirty = false;
    postId!: number;
    isOwner = false;
    isAdmin = false;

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
        private route: ActivatedRoute,
        private router: Router,
        private postService: PostService,
        private draftService: DraftService,
        private authService: AuthService,
        private toastService: ToastService
    ) { }

    ngOnInit(): void {
        this.postId = Number(this.route.snapshot.paramMap.get('id'));
        this.isAdmin = this.authService.isAdmin();
        this.initializeForm();
        this.loadPost();
    }

    ngOnDestroy(): void {
        if (this.isDirty) {
            this.saveDraft();
        }
    }

    initializeForm(): void {
        this.postForm = this.fb.group({
            title: [''],
            body: ['', [Validators.required, this.trimmedValidator]],
            mood: ['funny', Validators.required],
            tags: [[]]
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

    loadPost(): void {
        this.loading = true;
        this.postService.getPostById(this.postId).subscribe({
            next: (post) => {
                const userId = this.authService.currentUser()?.id;
                this.isOwner = userId === post.userId;

                if (!this.isOwner && !this.isAdmin) {
                    this.toastService.error('Access denied. You can only edit your own posts.');
                    this.router.navigate(['/feed']);
                    return;
                }

                // Check for draft first
                const draft = this.draftService.getEditPostDraft(userId!, this.postId);
                if (draft) {
                    this.postForm.patchValue({
                        title: draft.title || '',
                        body: draft.body || '',
                        mood: draft.mood || post.mood
                    });
                    this.selectedTags = draft.tags || post.tags;
                    this.toastService.info('Draft restored');
                } else {
                    this.postForm.patchValue({
                        title: post.title || '',
                        body: post.body,
                        mood: post.mood
                    });
                    this.selectedTags = post.tags || [];
                }

                this.loading = false;
                this.isDirty = false;
            },
            error: () => {
                this.loading = false;
                this.toastService.error('Failed to load post');
                this.router.navigate(['/feed']);
            }
        });
    }

    saveDraft(): void {
        const userId = this.authService.currentUser()?.id;
        if (!userId) return;

        const draft = {
            ...this.postForm.value,
            tags: this.selectedTags
        };
        this.draftService.saveEditPostDraft(userId, this.postId, draft);
        this.toastService.success('Draft saved successfully!');
        this.isDirty = false;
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

        this.loading = true;
        const updateData = {
            ...this.postForm.value,
            body: this.postForm.value.body.trim(),
            tags: this.selectedTags
        };

        this.postService.updatePost(this.postId, updateData).subscribe({
            next: () => {
                this.isDirty = false;
                const userId = this.authService.currentUser()?.id;
                if (userId) {
                    this.draftService.clearEditPostDraft(userId, this.postId);
                }
                this.toastService.success('Post updated successfully!');
                this.router.navigate(['/post', this.postId]);
            },
            error: () => {
                this.loading = false;
                this.toastService.error('Failed to update post');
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
