import { NgModule } from '@angular/core';
import { RouterModule, Routes } from '@angular/router';
import { CreatePostComponent } from './pages/create-post/create-post.component';
import { EditPostComponent } from './pages/edit-post/edit-post.component';
import { authGuard } from '../../core/guards/auth.guard';
import { canDeactivateGuard } from '../../core/guards/can-deactivate.guard';

const routes: Routes = [
  { 
    path: '', 
    component: CreatePostComponent,
    canActivate: [authGuard],
    canDeactivate: [canDeactivateGuard]
  }
];

@NgModule({
  imports: [RouterModule.forChild(routes)],
  exports: [RouterModule]
})
export class ComposerRoutingModule { }
