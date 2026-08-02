import { NgModule } from '@angular/core';
import { RouterModule, Routes } from '@angular/router';
import { AuthComponent } from './components/auth/auth.component';
import { GetSystemInfoComponent } from './components/get-system-info/get-system-info.component';
import { SignupComponent } from './components/signup/signup.component';

const routes: Routes = [
  {
    path: '', pathMatch: 'full', component: AuthComponent
  },
  {
    path: 'login', component: AuthComponent
  },
  {
    path: 'activation', component: GetSystemInfoComponent
  },
  {
    path: 'signup', component: SignupComponent
  }
];

@NgModule({
  imports: [RouterModule.forChild(routes)],
  exports: [RouterModule]
})
export class AuthRoutingModule { }