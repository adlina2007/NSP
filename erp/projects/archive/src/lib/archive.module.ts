import { NgModule } from '@angular/core';
import { ArchiveService, ArchiveCategoryService } from 'shareFormsArchive';
import { LibraryComponent } from './components/library/library.component';
import { NewFolderComponent } from './components/new-folder/new-folder.component';
import { UploadProgressComponent } from './components/upload-progress/upload-progress.component';
import { NzProgressModule } from 'ng-zorro-antd/progress';
import { ToColor, FileSizePipe, IconSetComponent } from 'common-modules';
import { NzFormModule } from 'ng-zorro-antd/form';
import { FormsModule, ReactiveFormsModule } from '@angular/forms';
import { NzDropDownModule } from 'ng-zorro-antd/dropdown';
import { NzSelectModule } from 'ng-zorro-antd/select';
import { NzModalModule } from 'ng-zorro-antd/modal';
import { NzPopconfirmModule } from 'ng-zorro-antd/popconfirm';
import { NzBreadCrumbModule } from 'ng-zorro-antd/breadcrumb';
import { NzCollapseModule } from 'ng-zorro-antd/collapse';
import { NzSwitchModule } from 'ng-zorro-antd/switch';
import { NzSpinModule } from 'ng-zorro-antd/spin';
import { CommonModule } from '@angular/common';
import { CommonServicesModule } from 'common-services';
@NgModule({
  declarations: [LibraryComponent, NewFolderComponent, UploadProgressComponent ], 
  exports: [LibraryComponent],
  imports:[ NzProgressModule, IconSetComponent,NzFormModule,ReactiveFormsModule,NzFormModule,NzDropDownModule,NzSelectModule,NzModalModule,NzPopconfirmModule,NzBreadCrumbModule,         NzCollapseModule,  FormsModule, NzSwitchModule, NzSpinModule,CommonModule, CommonServicesModule],
  providers: [ ArchiveCategoryService, ArchiveService, ToColor, FileSizePipe
  ]
})
export class ArchiveModule { }
