
import { CommonModule } from '@angular/common';
import { NgModule } from '@angular/core';
import { FormsHttpService, ScriptLoaderService } from 'common-services';
import { FormsModule, ReactiveFormsModule } from '@angular/forms';
import { CommonServicesModule } from 'common-services';
import { DataEntryComponent } from './components/data-entry/data-entry.component';
import { IconSetComponent, CommonModulesModule } from 'common-modules';
import { UploadProgressComponent } from './components/upload-progress/upload-progress.component';
import { SubFormComponent } from './components/sub-form/sub-form.component';
import { GridViewComponent } from './components/grid-view/grid-view.component';
import { RendererComponent } from './components/renderer/renderer.component';
import { UdtService } from './services/udt.service';
import { NzCollapseModule } from 'ng-zorro-antd/collapse';
import { OwlDateTimeModule, OwlNativeDateTimeModule } from '@danielmoncada/angular-datetime-picker';
import { MatrixHttpService } from './services/matrix-http.service';
import { ArchiveModule } from 'archive';
import { FormFlowService } from './services/flow.service';
import { FlowsService } from './services/flows.http.service';
import { LoginService } from './services/login.service';
import { MatrixComponent } from './components/matrix/matrix.component';
import { InputFormatDirective } from './directives/input-format.directive';
import { NzSliderModule } from 'ng-zorro-antd/slider';
import { NzInputNumberModule } from 'ng-zorro-antd/input-number';
import { OutboxComponent } from './components/outbox/outbox.component';
import { InboxComponent } from './components/inbox/inbox.component';
import { OutboxArchiveComponent } from './components/outbox-archive/outbox-archive.component';
import { ApiListComponent } from './components/apiList/apiList.component';
import { FormRolesComponent } from './components/FormRoles/formRoles.component';
import { WbsComponent } from './components/wbs/wbs.component';
import { WbsUpdateComponent } from './components/modals/wbs-update/wbs-update.component';
import { WbsCreateComponent } from './components/modals/wbs-create/wbs-create.component';
import { ManageAttachmentsComponent } from './components/manage-attachments/manage-attachments.component';
import { FormPreviewComponent } from './components/form-preview/form-preview.component';
import { FormAdminModule } from './formAdmin/formAdmin.module';
import { TableListComponent } from './formAdmin/components/tableList/tableList.component';
import { FormTypetHttpService } from './services/formType.http.service';
import { MapService } from './services/map.service';
import { MapComponent } from './components/map-widget/map.component';
import { FlowDesignerInputComponent } from './components/designer_input/designer_input.component';
import { FlowDesignerComponent } from './components/designer/flow-designer.component';
import { Toolbox1Component } from './components/toolbox1/toolbox1.component';
import { NzCheckboxGroupComponent } from "ng-zorro-antd/checkbox";
import { CodeStructureService } from './services/code-structure.service';
import { NzPopoverModule } from 'ng-zorro-antd/popover';
import { FlowHistoryComponent } from './components/flow-history/flow-history.component';
import { recordHistoryModalComponent } from './components/recordHistoryModal/recordHistoryModal.Component';
import { NzAutocompleteModule } from 'ng-zorro-antd/auto-complete';
import { WorkFlowDesignListComponent } from './components/workFlowDesignList/workFlowDesignList.component';
import { RecordHistoryGridComponent } from './components/recordHistoryGrid/recordHistoryGrid.component';
import { NzTagModule } from 'ng-zorro-antd/tag';
import { OtpComponent } from './components/otp/otp.component';
import { SendEmailModalComponent } from './components/sendEmailModal/sendEmailModal.Component';
import { MailHttpService } from './services/mail.http.service';
import { shareFormsArchiveModule } from 'shareFormsArchive';
import { FlowDesignerCamundaComponent } from './components/designer-camunda/flow-designer-camunda.component';
import { FlowDesignerInputCamundaComponent } from './components/designer_input-camunda/designer_input-camunda.component';
import { NzEmptyModule } from 'ng-zorro-antd/empty';// 'ng-zorro-antd/core/config';
import { FormWidgetService } from './services/FormWidget.service';

@NgModule({
    imports: [
        CommonModule, ReactiveFormsModule, NzAutocompleteModule, FormsModule, CommonServicesModule
        , IconSetComponent, CommonModulesModule, NzCollapseModule, OwlDateTimeModule, OwlNativeDateTimeModule, ArchiveModule
        , NzSliderModule, NzInputNumberModule, FormAdminModule, NzCheckboxGroupComponent, NzPopoverModule, NzTagModule
        ,shareFormsArchiveModule
    ],
    exports: [OutboxComponent, InboxComponent, TableListComponent, FlowDesignerInputComponent, WorkFlowDesignListComponent,FlowDesignerInputCamundaComponent],
    declarations: [
        DataEntryComponent, RecordHistoryGridComponent, MatrixComponent, UploadProgressComponent, SubFormComponent, GridViewComponent, RendererComponent,
        InputFormatDirective, OutboxArchiveComponent, ApiListComponent, FormRolesComponent, WbsComponent, WbsUpdateComponent, WbsCreateComponent, ManageAttachmentsComponent,
        FlowDesignerInputComponent, FlowDesignerComponent,FlowDesignerCamundaComponent,FlowDesignerInputCamundaComponent, FormPreviewComponent, OutboxComponent, InboxComponent, MapComponent, Toolbox1Component, FlowHistoryComponent, recordHistoryModalComponent,
        WorkFlowDesignListComponent, SendEmailModalComponent, OtpComponent
    ],
    providers: [
        FormsHttpService,FormWidgetService, UdtService, MatrixHttpService, FormFlowService, FlowsService, LoginService, FormTypetHttpService, MapService, CodeStructureService, MailHttpService

        , NzEmptyModule,
     // useValue: {nzDefaultEmptyContent: 'داده‌ای برای نمایش وجود ندارد',}
    ],
})
export class formsModule {
    /**
     *
     */
    constructor(private _loader: ScriptLoaderService) {
        //_idb.checkDb();
        /*********/

        if (!(window as any).Stimulsoft) {
            console.log('start to loading stimulsoft js......', new Date());
            window.setTimeout(() => {
                this._loader.loadScript('/assets/lib/stimulsoft.reports.js').then(() => {
                    this._loader.loadScript('/assets/lib/stimulsoft.viewer.js').then(() => {
                        console.log('stimulsoft js has been loaded successfully.', new Date());
                    })
                });
            }, 6000);
        }
    }
}

