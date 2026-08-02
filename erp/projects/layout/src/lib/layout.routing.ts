import { NgModule } from "@angular/core";
import { RouterModule, Routes } from "@angular/router";
import { PanelLayoutNewComponent } from "./componentNew/panel-layout/panel-layoutNew.component";
import { AppGuard } from "common-services";

const routes: Routes = [
    {
        path:'',
       //  component: PanelLayoutComponent,
       component: PanelLayoutNewComponent,
       //  component: PanelLayoutNew2Component,
        canActivate: [AppGuard]
    }
]

@NgModule({
  imports: [RouterModule.forChild(routes)],
  exports: [RouterModule]
})
export class LayoutRoutingModule { }