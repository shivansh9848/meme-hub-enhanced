import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ReactiveFormsModule } from '@angular/forms';
import { FeedRoutingModule } from './feed-routing.module';
import { FeedListComponent } from './pages/feed-list/feed-list.component';
import { PostDetailComponent } from './pages/post-detail/post-detail.component';
import { PostCardComponent } from './components/post-card/post-card.component';
import { PostFiltersComponent } from './components/post-filters/post-filters.component';
import { SpoilerTextComponent } from './components/spoiler-text/spoiler-text.component';
import { UiButtonComponent } from '../../shared/components/ui-button/ui-button.component';
import { UiCardComponent } from '../../shared/components/ui-card/ui-card.component';
import { UiTagComponent } from '../../shared/components/ui-tag/ui-tag.component';
import { UiLoadingComponent } from '../../shared/components/ui-loading/ui-loading.component';
import { RelativeTimePipe } from '../../shared/pipes/relative-time.pipe';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatSelectModule } from '@angular/material/select';
import { MatChipsModule } from '@angular/material/chips';
import { MatIconModule } from '@angular/material/icon';
import { MatButtonModule } from '@angular/material/button';
import { MatDividerModule } from '@angular/material/divider';

@NgModule({
    declarations: [],
    imports: [
        CommonModule,
        ReactiveFormsModule,
        FeedRoutingModule,
        FeedListComponent,
        PostDetailComponent,
        PostCardComponent,
        PostFiltersComponent,
        SpoilerTextComponent,
        UiButtonComponent,
        UiCardComponent,
        UiTagComponent,
        UiLoadingComponent,
        RelativeTimePipe,
        MatFormFieldModule,
        MatInputModule,
        MatSelectModule,
        MatChipsModule,
        MatIconModule,
        MatButtonModule,
        MatDividerModule
    ]
})
export class FeedModule { }
