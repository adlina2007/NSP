
import { CommonModule } from '@angular/common';
import { NgModule } from '@angular/core';
import { ShareFormsArchiveService } from './share-forms-archive.service';
import { PreviewComponent } from './components/preview/preview.component';
//import { FormsRoutingModule } from './forms.routing';
import { NzInputModule } from 'ng-zorro-antd/input';
import { FormsModule, ReactiveFormsModule } from '@angular/forms';
import { NzFormModule } from 'ng-zorro-antd/form';
import { NzButtonModule } from 'ng-zorro-antd/button';
import { CommonServicesModule } from 'common-services';
import { IconSetComponent } from 'common-modules';
import { ArchiveCategoryService } from './services/archive-category.service';
import { ArchiveService } from './services/archive.service';
import {EntityArchiveService } from './services/entity-archive.service';
import { NzCardModule } from 'ng-zorro-antd/card';
import { AmChartModule } from './components/am-chart/am-chart.module';
@NgModule({
    imports: [CommonModule, //FormsRoutingModule,
        ReactiveFormsModule,NzCardModule, FormsModule, NzInputModule, NzFormModule, NzButtonModule, CommonServicesModule, IconSetComponent,AmChartModule
    ],
    exports: [ PreviewComponent,AmChartModule],
    declarations: [ PreviewComponent],
    providers: [ ShareFormsArchiveService, ArchiveCategoryService, ArchiveService, EntityArchiveService ],
})
export class shareFormsArchiveModule { }
