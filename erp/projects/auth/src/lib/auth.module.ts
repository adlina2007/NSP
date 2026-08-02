
import { CommonModule } from '@angular/common';
import { NgModule } from '@angular/core';
import { AuthService } from './services/auth.service';
import { AuthComponent } from './components/auth/auth.component';
import { AuthRoutingModule } from './auth.routing';
import { DntCaptchaComponent } from './components/captcha/captcha.component';
import { NzInputModule } from 'ng-zorro-antd/input';
import { GetSystemInfoComponent } from './components/get-system-info/get-system-info.component';
import { SignupComponent } from './components/signup/signup.component';
import { FormsModule, ReactiveFormsModule } from '@angular/forms';
import { NzFormModule } from 'ng-zorro-antd/form';
import { NzButtonModule } from 'ng-zorro-antd/button';
import { CommonServicesModule } from 'common-services';
import { UdtService } from './services/formUdt.service';
import { CommonModulesModule, JalaliDatePickerComponent } from 'common-modules';

@NgModule({
    imports: [
        CommonModule,
        AuthRoutingModule,
        ReactiveFormsModule, FormsModule,
        NzInputModule, NzFormModule,NzButtonModule,
        CommonServicesModule,JalaliDatePickerComponent
        ,CommonModulesModule
    ],
    exports: [],
    declarations: [
        AuthComponent,
        DntCaptchaComponent,
        GetSystemInfoComponent,
        SignupComponent
    ],
    providers: [
        AuthService , UdtService       
    ],
})
export class AuthModule { }
