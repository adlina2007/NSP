import { NgModule } from '@angular/core';
import { IconSetComponent } from './components/icon-set/icon-set.component';
import { NzFormModule } from 'ng-zorro-antd/form';
import { NzBadgeModule } from 'ng-zorro-antd/badge';
import { NzButtonModule } from 'ng-zorro-antd/button';
import { NzInputModule } from 'ng-zorro-antd/input';
import { NzPopconfirmModule } from 'ng-zorro-antd/popconfirm';
import { NzSelectModule } from 'ng-zorro-antd/select';
import { NzSwitchModule } from 'ng-zorro-antd/switch';
import { NzBreadCrumbModule } from 'ng-zorro-antd/breadcrumb';
import { NzDropDownModule } from 'ng-zorro-antd/dropdown';
import { NzModalModule } from 'ng-zorro-antd/modal';
import { NzProgressModule } from 'ng-zorro-antd/progress';
import { NzTableModule } from 'ng-zorro-antd/table';
import { NzTabsModule } from 'ng-zorro-antd/tabs';
import { NzToolTipModule } from 'ng-zorro-antd/tooltip';
import { NzCardModule } from 'ng-zorro-antd/card';
import { NzDividerModule } from 'ng-zorro-antd/divider';
import { NzRadioModule } from 'ng-zorro-antd/radio';
import { NzSpinModule } from 'ng-zorro-antd/spin';
import { NzTreeModule } from 'ng-zorro-antd/tree';
import { JalaliDatePickerComponent } from './components/jalali-date-picker/jalali-date-picker.component';
import { CkeditorComponent } from './components/ckeditor/ckeditor.component';
import { ReportViewerComponent } from './components/report-viewer/report-viewer.component';
import { toJalaliPipe } from './pipes/to-jalali.pipe';
import { ToGregorianPipe } from './pipes/to-gregorian.pipe';
import { MoneyPipe } from './pipes/money.pipe';
import { FileSizePipe } from './pipes/file-size.pipe';
import { Num2LetterPipe } from './pipes/num-to-letter.pipe';
import { ToColor } from './pipes/to-color.pipe';
import { BindPipe } from './pipes/bind-pipe';
import { ToFixedPipe } from './pipes/fixed-number.pipe';
import { SafeHtmlPipe } from './pipes/safehtml-pipe';
import { NumberAbbreviationPipe } from './pipes/number-abbreviation.pipe';
import { RelativeTimePipe} from './pipes/relative-time.pipe';

import { NzCollapseModule } from 'ng-zorro-antd/collapse';
import { NumbersService } from './services/numbers.service';
import { CommonModule, KeyValuePipe } from '@angular/common';
import { GridSelectComponent } from './components/grid-select/grid-select.component';
import { FormsModule, ReactiveFormsModule } from '@angular/forms';
import { FormFlowService } from './services/flow.service';
import { FlowsService } from './services/flows.http.service';
import { NzPopoverModule } from 'ng-zorro-antd/popover';
import { NzMentionModule } from 'ng-zorro-antd/mention';

@NgModule({
  declarations: [
    ReportViewerComponent, toJalaliPipe, ToGregorianPipe, MoneyPipe, FileSizePipe, Num2LetterPipe
    , BindPipe, ToFixedPipe, SafeHtmlPipe,RelativeTimePipe
    , NumberAbbreviationPipe, ToColor, GridSelectComponent
  ],
  imports: [
    IconSetComponent, CommonModule,
    NzFormModule, NzInputModule, NzButtonModule, NzSelectModule, NzSwitchModule, NzBadgeModule, NzPopconfirmModule, ReactiveFormsModule, FormsModule,
    NzTableModule, NzToolTipModule, NzTabsModule, NzModalModule, NzBreadCrumbModule, NzProgressModule, NzDropDownModule,
    NzTreeModule, NzDividerModule, NzRadioModule, NzCardModule, NzSpinModule,NzPopoverModule
    , JalaliDatePickerComponent, CkeditorComponent
    , NzCollapseModule, NzMentionModule
  ],
  exports: [
    IconSetComponent,
    NzFormModule, NzInputModule, NzButtonModule, NzSelectModule, NzSwitchModule, NzBadgeModule, NzPopconfirmModule,
    NzTableModule, NzToolTipModule, NzTabsModule, NzModalModule, NzBreadCrumbModule, NzProgressModule, NzDropDownModule,
    NzTreeModule, NzDividerModule, NzRadioModule, NzCardModule, NzSpinModule
    , JalaliDatePickerComponent, CkeditorComponent, GridSelectComponent
    , toJalaliPipe, ToGregorianPipe, MoneyPipe, FileSizePipe, Num2LetterPipe
    , BindPipe, ToFixedPipe, SafeHtmlPipe
    , NumberAbbreviationPipe,RelativeTimePipe
    , ToColor
    , NzCollapseModule, NzMentionModule
  ], providers: [
    FileSizePipe, ToGregorianPipe, MoneyPipe, toJalaliPipe, NumbersService, KeyValuePipe, NumberAbbreviationPipe, Num2LetterPipe,FormFlowService, FlowsService
  ],
})
export class CommonModulesModule {
  /**
   *
   */
  constructor() {
    
  }
}
