import { Component, Output, EventEmitter, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormBuilder, FormGroup, ReactiveFormsModule } from '@angular/forms';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatSelectModule } from '@angular/material/select';
import { MatCheckboxModule } from '@angular/material/checkbox';
import { MatIconModule } from '@angular/material/icon';
import { debounceTime, distinctUntilChanged } from 'rxjs/operators';
import { PostFilters } from '../../../../core/services/post.service';
import { UiCardComponent } from '../../../../shared/components/ui-card/ui-card.component';
import { UiButtonComponent } from '../../../../shared/components/ui-button/ui-button.component';

@Component({
    selector: 'app-post-filters',
    standalone: true,
    imports: [
        CommonModule,
        ReactiveFormsModule,
        MatFormFieldModule,
        MatInputModule,
        MatSelectModule,
        MatCheckboxModule,
        MatIconModule,
        UiCardComponent,
        UiButtonComponent
    ],
    templateUrl: './post-filters.component.html',
    styleUrls: ['./post-filters.component.scss']
})
export class PostFiltersComponent implements OnInit {
    @Output() filtersChange = new EventEmitter<PostFilters>();

    filterForm!: FormGroup;

    teams = ['Engineering', 'Product', 'Design', 'Marketing', 'Sales', 'HR'];
    moods = [
        { value: 'happy', label: '😊 Happy' },
        { value: 'funny', label: '😂 Funny' },
        { value: 'sarcastic', label: '😏 Sarcastic' },
        { value: 'confused', label: '😕 Confused' },
        { value: 'stressed', label: '😰 Stressed' },
        { value: 'tired', label: '😴 Tired' },
        { value: 'nervous', label: '😬 Nervous' },
        { value: 'excited', label: '🤩 Excited' }
    ];
    sortOptions = [
        { value: 'newest', label: 'Newest First' },
        { value: 'oldest', label: 'Oldest First' }
    ];

    allTags = [
        'onboarding', 'typescript', 'pov', 'sprint', 'product', 'agile',
        'code-review', 'architecture', 'production', 'debugging', 'incident',
        'meetings', 'standup', 'coffee', 'ascii', 'break', 'documentation',
        'best-practices', 'client', 'feature-request', 'design', 'git',
        'merge', 'version-control', 'deployment', 'friday'
    ];

    constructor(private fb: FormBuilder) { }

    ngOnInit(): void {
        this.filterForm = this.fb.group({
            search: [''],
            team: [''],
            mood: [''],
            tags: [[]],
            sort: ['newest'],
            saved: [false],
            liked: [false]
        });

        // Emit filter changes with debounce for search
        this.filterForm.get('search')?.valueChanges
            .pipe(
                debounceTime(300),
                distinctUntilChanged()
            )
            .subscribe(() => this.emitFilters());

        // Emit immediately for other filters
        this.filterForm.valueChanges
            .pipe(
                distinctUntilChanged((prev, curr) => {
                    // Only emit if non-search fields changed
                    return prev.team === curr.team &&
                        prev.mood === curr.mood &&
                        prev.sort === curr.sort &&
                        prev.saved === curr.saved &&
                        prev.liked === curr.liked &&
                        JSON.stringify(prev.tags) === JSON.stringify(curr.tags);
                })
            )
            .subscribe(() => this.emitFilters());
    }

    emitFilters(): void {
        const filters: PostFilters = {
            q: this.filterForm.value.search || undefined,
            team: this.filterForm.value.team || undefined,
            mood: this.filterForm.value.mood || undefined,
            tags: this.filterForm.value.tags?.length > 0 ? this.filterForm.value.tags : undefined,
            sort: this.filterForm.value.sort || 'newest',
            saved: this.filterForm.value.saved || undefined,
            liked: this.filterForm.value.liked || undefined
        };
        this.filtersChange.emit(filters);
    }

    clearFilters(): void {
        this.filterForm.reset({
            search: '',
            team: '',
            mood: '',
            tags: [],
            sort: 'newest',
            saved: false,
            liked: false
        });
    }
}
