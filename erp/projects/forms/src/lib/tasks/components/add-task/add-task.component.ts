import { Component, inject } from '@angular/core';
import { NZ_MODAL_DATA, NzModalRef, NzModalService } from 'ng-zorro-antd/modal';
import { ITaskListModel, IUsersTaskModel } from '../../models/system-admin-task-management.model';
import { FormControl, FormGroup, Validators } from '@angular/forms';
import { globalization, ApiMethods, LanguageService, LookupsService, IDBCoreTablesService } from 'common-services';
import { NzMessageService } from 'ng-zorro-antd/message';
import { TaskRegisterService } from 'common-services';
import { FormAdminService } from '../../../formAdmin/services/form-admin.service';
import { IJobListModel } from '../../models/system-admin-task-management.model';
import { ToGregorianPipe } from 'common-modules';
import { LoginRegisterService, IUserListModel } from 'shareAdminAuthDashboard';
import { toJalaliPipe } from 'common-modules';
import { RendererComponent } from '../../../components/renderer/renderer.component';
import { number } from 'mathjs';
import { IFormFileModel } from '../../../models/data.models';
import { ArchiveService, EntityArchiveService, PreviewComponent } from 'shareFormsArchive';
import { SafeResourceUrl } from '@angular/platform-browser';

@Component({
  selector: 'app-add-task',
  templateUrl: './add-task.component.html',
  styleUrl: './add-task.component.scss',
  standalone: false
})
export class AddTaskComponent {
  g = globalization;
  loading: boolean;
  currentUploadingFileName: string = '';
  currentUploadingPercent: number = 0;
  baseFileSize: number = 20971520;
  archiveCategory: any = {};
  formKey: string = 'dbo.Tasks';
  formMetadataEntityName: string = 'dbo.Tasks';
  formNameOpenLink: string = '';
  readonly #modal = inject(NzModalRef);
  readonly _modalRef?: NzModalRef;
  readonly nzModalData: ITaskListModel = inject(NZ_MODAL_DATA);
  //modalData: IUserListModel = JSON.parse(this.nzModalData);
  isEdit: boolean = false;
  AccessEdit: boolean = false;
  TypeJobWeekly: boolean = false;
  TypeJobMonthly: boolean = false;
  TypeJobYearly: boolean = false;
  TypeJobTimely: boolean = true;
  doRepeat: boolean = false;
  listLookupType: any;
  daysOfMonth: any[] = [];
  selectedDayOfMonth: number;
  selectedMonth: string | null = null;
  allUsers: IUserListModel[] = [];

  dataSource: IUsersTaskModel[] = [];
  TaskUsers: any[] = [];
  files: IFormFileModel[] = [];
  daysOfWeek: any[] = [];
  selectedDay: number = null;
  monthsValue: any[] = [];
  selectedTypes: string | null = null;
  ls: number;
  years = [];
  selectedTypesShow: boolean = true;
  listFormName: any;
  listTaskName: any;
  listUser: IUserListModel[] = [];
  categorys: any[] = [];
  prioritys: any[] = [];
  dependencyTypes: any[] = [];
  RepeatTypes: any[] = [];

  title: FormControl = new FormControl(this.nzModalData.title, [Validators.required]);
  lastStatus: FormControl = new FormControl(this.nzModalData.lastStatus.toString(), []);
  id: FormControl = new FormControl(this.nzModalData.id, []);
  description: FormControl = new FormControl(this.nzModalData.description, []);
  formName: FormControl = new FormControl(this.nzModalData.formName, []);
  reminder: FormControl = new FormControl(this.nzModalData.reminder, []);
  userId: FormControl = new FormControl([this.nzModalData.userId], [Validators.required]);
  fromHour: FormControl = new FormControl(8);
  toHour: FormControl = new FormControl(8);

  PlanTime: FormControl = new FormControl(this.nzModalData.PlanTime, []);
  RealTime: FormControl = new FormControl(this.nzModalData.RealTime, []);
  category: FormControl = new FormControl(this.nzModalData.category, []);
  fileupload: FormControl = new FormControl(this.nzModalData.fileupload, []);
  priority: FormControl = new FormControl(this.nzModalData.PriorityId, []);
  RepeatType: FormControl = new FormControl(this.nzModalData.RepeatType, []);
  dependencyTask: FormControl = new FormControl(this.nzModalData.DependencyTask, []);
  dependencyType: FormControl = new FormControl(this.nzModalData.DependencyType, []);

  fromDate: FormControl = new FormControl(this.nzModalData.fromDate, []);
  toDate: FormControl = new FormControl(this.nzModalData.toDate, []);
  months: FormControl = new FormControl(this.nzModalData.months?.split(','), []);
  daysWeek: FormControl = new FormControl(this.nzModalData.daysWeek?.split(',') || [], []);
  daysMonth: FormControl = new FormControl(this.nzModalData.daysMonth?.split(','), []);
  fromYear: FormControl = new FormControl(this.nzModalData.fromYear, []);
  toYear: FormControl = new FormControl(this.nzModalData.toYear, []);
  realDoDate: FormControl = new FormControl(this.nzModalData.realDoDate, []);
  doningPercent: FormControl = new FormControl(this.nzModalData.DoningPercent, []);
  myForm: FormGroup = new FormGroup({
    title: this.title,
    id: this.id,
    lastStatus: this.lastStatus,
    description: this.description,
    formName: this.formName,
    reminder: this.reminder,
    userId: this.userId,
    fromHour: this.fromHour,
    toHour: this.toHour,
    fromDate: this.fromDate,
    toDate: this.toDate,
    PlanTime: this.PlanTime,
    RealTime: this.RealTime,
    category: this.category,

    fileupload: this.fileupload,
    priority: this.priority,
    RepeatType: this.RepeatType,
    dependencyTask: this.dependencyTask,
    dependencyType: this.dependencyType,
    months: this.months,
    daysWeek: this.daysWeek,
    daysMonth: this.daysMonth,
    fromYear: this.fromYear,
    toYear: this.toYear,
    realDoDate: this.realDoDate,
    doningPercent: this.doningPercent,
  });
  jalaliDate = { year: 1400, month: 5, day: 20 }; // Example Jalali date
  miladiDate: Date;

  lang: string = 'en';
  fileUrl: SafeResourceUrl = null;
  FileTitle: string = '';
  constructor(
    private nzMessageService: NzMessageService
    , private _Task: TaskRegisterService
    , private _lookupService: LookupsService
    , private _FormAdminService: FormAdminService
    , private _toGregorianPipe: ToGregorianPipe
    , private _toJalaliPipe: toJalaliPipe
    , private _Auth: LoginRegisterService
    , private _idb: IDBCoreTablesService
    , private _entityArchive: EntityArchiveService
    , private _archive: ArchiveService
    , private nzModalService: NzModalService
    , public _language: LanguageService
  ) {
    try {
      // Generate years from 2025 to 2050
      for (let year = 2025; year <= 2050; year++) {
        this.years.push(
          { id: year.toString(), name: year.toString() }
        );
      }
      for (let day = 1; day <= 31; day++) {
        this.daysOfMonth.push(
          { id: day.toString(), name: day.toString() }
        );
      }
      this.monthsValue.push(
        { label: this.g[this._language.lang].January, value: 'January' },
        { label: this.g[this._language.lang].February, value: 'February' },
        { label: this.g[this._language.lang].March, value: 'March' },
        { label: this.g[this._language.lang].April, value: 'April' },
        { label: this.g[this._language.lang].May, value: 'May' },
        { label: this.g[this._language.lang].June, value: 'June' },
        { label: this.g[this._language.lang].July, value: 'July' },
        { label: this.g[this._language.lang].August, value: 'August' },
        { label: this.g[this._language.lang].September, value: 'September' },
        { label: this.g[this._language.lang].October, value: 'October' },
        { label: this.g[this._language.lang].November, value: 'November' },
        { label: this.g[this._language.lang].December, value: 'December' });
      this.daysOfWeek.push(
        { label: this.g[this._language.lang].Monday, value: this.g[this._language.lang].Monday },
        { label: this.g[this._language.lang].Tuesday, value: this.g[this._language.lang].Tuesday },
        { label: this.g[this._language.lang].Wednesday, value: this.g[this._language.lang].Wednesday },
        { label: this.g[this._language.lang].Thursday, value: this.g[this._language.lang].Thursday },
        { label: this.g[this._language.lang].Friday, value: this.g[this._language.lang].Friday },
        { label: this.g[this._language.lang].Saturday, value: this.g[this._language.lang].Saturday },
        { label: this.g[this._language.lang].Sunday, value: this.g[this._language.lang].Sunday });

      this.nzModalData = inject(NZ_MODAL_DATA);
      this._modalRef = inject(NzModalRef);

      this.applySettings();
      this.getLookup("taskCategory");
      this.getPriority("Priority");
      this.getDependency("dependencyTypes");
      this.getRepeatType("RepeatType");

    } catch (error) { }
  }
  async ngOnInit(): Promise<void> {
    this.getTaskStatus();
    this.getFormName();
    this.getTaskName();
    this.getUser();

    if (this.nzModalData.id != null) {
      const inputString = this.nzModalData.formName;
      let tableName = inputString.replace('/panel/forms/', '');
      this.formNameOpenLink = tableName;
      //*********** selected range for add new task **************
      if (this.nzModalData.id == "0") {

        if (this.myForm && this.myForm.controls['fromDate']) {
          if (this.lang == 'fa') {
            this.myForm.controls['fromDate'].setValue(this._toJalaliPipe.transform(this.nzModalData.title, 'date'));//hasTime
            this.myForm.controls['toDate'].setValue(this._toJalaliPipe.transform(this.nzModalData.title, 'date'));//hasTime
          }
          else {
            this.myForm.controls['fromDate'].setValue(new Date(this.nzModalData.title));
            this.myForm.controls['toDate'].setValue(new Date(this.nzModalData.title));
          }
        }
        if (this.myForm && this.myForm.controls['toDate']) {
          if (this.lang == 'fa') {
            const now = new Date(this.nzModalData.description); // your existing Date
            console.log('updated => ' + now);
            const updated = new Date(now.getTime() - 24 * 60 * 60 * 1000); // 
            console.log('updated after 1 min => ' + updated);
            let ToDate = updated.getFullYear() + '-' + (number(updated.getMonth()) + 1).toString() + '-' + updated.getDate();
            console.log('ToDate => ' + ToDate);
            this.myForm.controls['toDate'].setValue(this._toJalaliPipe.transform(ToDate));//hasTime
          }
          else {
            this.myForm.controls['toDate'].setValue(new Date(this.nzModalData.description));
          }
        }
        this.myForm.controls['title'].setValue("");
        this.myForm.controls['description'].setValue("");
      }
      else {
        this.isEdit = true;

        this.myForm.controls['lastStatus'].setValue(this.nzModalData.lastStatus.toString());
        this.myForm.controls['formName'].setValue(this.nzModalData.formName.toString());
        //this.myForm.controls['reminder'].setValue(this.nzModalData.reminder);
        this.myForm.controls['PlanTime'].setValue(this.nzModalData.PlanTime);
        this.myForm.controls['RealTime'].setValue(this.nzModalData.RealTime);
        this.myForm.controls['category'].setValue(this.nzModalData.categoryId);

        if (this.lang == 'fa' && (this.nzModalData.fromDate != '' && this.nzModalData.fromDate != null)) {
          this.myForm.controls['fromDate'].setValue(this._toJalaliPipe.transform((this.nzModalData.fromDate.toString().substring(0, 10)).replaceAll('-', '/')));
          this.myForm.controls['toDate'].setValue(this._toJalaliPipe.transform((this.nzModalData.toDate.toString().substring(0, 10)).replaceAll('-', '/')));
        } else if (this.nzModalData.fromDate != '' && this.nzModalData.fromDate != null) {
          this.myForm.controls['fromDate'].setValue(this.nzModalData.fromDate.toString().substring(0, 10));
          this.myForm.controls['toDate'].setValue(this.nzModalData.toDate.toString().substring(0, 10));
        }

        if (this.lang == 'fa' && (this.nzModalData.realDoDate != '' && this.nzModalData.realDoDate != null)) {
          if (this.lang == 'fa') {
            this.myForm.controls['realDoDate'].setValue(this._toJalaliPipe.transform(this.nzModalData.realDoDate, 'date'));//hasTime
          }
          else if (this.nzModalData.realDoDate != '' && this.nzModalData.realDoDate != null) {
            this.myForm.controls['realDoDate'].setValue(new Date(this.nzModalData.realDoDate));
          }
        }
        if (this.lang == 'fa' && (this.nzModalData.reminder != '' && this.nzModalData.reminder != null)) {
          if (this.lang == 'fa') {
            this.myForm.controls['reminder'].setValue(this._toJalaliPipe.transform(this.nzModalData.reminder, 'hasTime'));//hasTime
          }
          else if (this.nzModalData.reminder != '' && this.nzModalData.reminder != null) {
            this.myForm.controls['reminder'].setValue(new Date(this.nzModalData.reminder));
          }
        }

        if (this.lang == 'fa' && (this.nzModalData.reminder != '' && this.nzModalData.reminder != null)) {
          if (this.lang == 'fa') {
            this.myForm.controls['reminder'].setValue(this._toJalaliPipe.transform(this.nzModalData.reminder, 'hasTime'));//hasTime
          }
          else if (this.nzModalData.reminder != '' && this.nzModalData.reminder != null) {
            this.myForm.controls['reminder'].setValue(new Date(this.nzModalData.reminder));
          }
        }

        this.myForm.controls['RepeatType'].setValue(this.nzModalData.RepeatType);


        this.myForm.controls['doningPercent'].setValue(this.nzModalData.DoningPercent);
        this.myForm.controls['doningPercent'].markAsDirty();
        this.myForm.controls['doningPercent'].markAsTouched();
        //************* */
        if (this.nzModalData.RepeatType != null && this.nzModalData.RepeatType != "") {
          this.doRepeat = true;
          //check Weekly
          this.onRepeatTypeChange(this.nzModalData.RepeatType);

          this.myForm.controls['daysWeek'].setValue(this.nzModalData.daysWeek.split(','));
          this.myForm.controls['months'].setValue(this.nzModalData.months.split(','));
          this.myForm.controls['daysMonth'].setValue(this.nzModalData.daysMonth.split(','));
          if (this.nzModalData.fromYear != null) {
            this.myForm.controls['fromYear'].setValue(this.nzModalData.fromYear);
          } if (this.nzModalData.toYear != null) {
            this.myForm.controls['toYear'].setValue(this.nzModalData.toYear);
          }
        }
        //check files

        if (!(!this.nzModalData.taskId)) {
          this.queryOnFiles(this.nzModalData.taskId);
        }
      }
      if (this.nzModalData.DependencyType != 0) {
        this.myForm.controls['dependencyType'].setValue(this.nzModalData.DependencyType);
      }
      this.myForm.controls['priority'].setValue(this.nzModalData.PriorityId);
      this.myForm.controls['PlanTime'].setValue(this.nzModalData.PlanTime);
      this.myForm.controls['RealTime'].setValue(this.nzModalData.RealTime);
      //check creator id for access to edit

      if (!(!this.nzModalData.taskId)) {
        this.checkAccessEdit(this.nzModalData.taskId);
      }
    }
    else {
      const now = new Date(Date.now());
      let fDate = now.toLocaleDateString('en-US');
      if (this.lang == 'fa') {
        const year = now.getFullYear();
        const month = String(now.getMonth() + 1).padStart(2, '0');
        const day = String(now.getDate()).padStart(2, '0');
        fDate = this._toJalaliPipe.transform(`${year}/${month}/${day}`);
      }
      console.log('Formatted date:', fDate);
      if (this.myForm && this.myForm.controls['fromDate']) {
        this.myForm.controls['fromDate'].setValue(fDate);
        this.myForm.controls['toDate'].setValue(fDate);
      } else {
        console.error('Form or control not found');
      }
      //set default type repeat
      this.selectedTypes = 'Daily';
    }
  }
  async getRepeatType(code: string) {
    this.RepeatTypes = [
      { id: '', title: '----' }
      , { id: 'Daily', title: 'روزانه' }
      , { id: 'Weekly', title: 'هفتگی' }
      , { id: 'Monthly', title: 'ماهیانه' }
      , { id: 'Yearly', title: 'سالیانه' }
    ];
    //set default     
    //this.myForm.controls['RepeatType'].setValue('Daily');

  }
  async getDependency(code: string) {
    let resp = await this._lookupService.request({
      action: this._lookupService.actions.AllLookupByCode,
      method: ApiMethods.get,
      query: this._lookupService.encodeQueryData({ code: code })
    });
    if (resp.succeed) {
      this.dependencyTypes = resp.data;
      //set default 
      // if (resp.data.length > 0) {
      //   this.myForm.controls['dependencyType'].setValue(resp.data[0].id.toString());
      // }
    }
    else {
      this.nzMessageService.error(resp.message || resp['errors'][0]);
    }
  }
  async getPriority(code: string) {
    let resp = await this._lookupService.request({
      action: this._lookupService.actions.AllLookupByCode,
      method: ApiMethods.get,
      query: this._lookupService.encodeQueryData({ code: code })
    });
    if (resp.succeed) {
      this.prioritys = resp.data;
      //set default 

      if (resp.data.length > 0 && this.isEdit == false) {
        this.myForm.controls['priority'].setValue(resp.data[0].id);
      }
    }
    else {
      this.nzMessageService.error(resp.message || resp['errors'][0]);
    }
  }
  async getLookup(code: string) {
    let resp = await this._lookupService.request({
      action: this._lookupService.actions.AllLookupByCode,
      method: ApiMethods.get,
      query: this._lookupService.encodeQueryData({ code: code })
    });
    if (resp.succeed) {
      this.categorys = resp.data;
      //set default 

      if (resp.data.length > 0 && this.isEdit == false) {
        this.myForm.controls['category'].setValue(resp.data[0].id);
      }
    }
    else {
      this.nzMessageService.error(resp.message || resp['errors'][0]);
    }
  }
  formLinkClick() {
    if (this.formNameOpenLink.length > 0) {
      let modal = this.nzModalService.create({
        nzMask: true,
        nzClosable: true,
        nzCloseOnNavigation: true,
        nzMaskClosable: false,
        nzContent: RendererComponent,
        nzData: {
          child: null,
          parentId: null,
          flowItem: {
            // referenceCode: data.key,
            // formName: data.levelLink,
            // parentId: data.key,
            // formMode: mode,
          },
        },
        nzTitle: ' ',
        nzWrapClassName: 'data-entry-modal',
        nzFooter: '   ',
      });

      modal.componentInstance.formKey = this.formNameOpenLink.split('/')[1];
      //modal.componentInstance.formKey = item.dependentTo;
      // modal.componentInstance.constantFilters.push({
      //     key: `=${item.dependentField}`,
      //     value: this.editId.toString()
      // })
      modal.afterClose.subscribe(() => {
        //this.ngOnInit();
      });
    }
    else {
      this.nzMessageService.warning(this.g[this._language.lang].mustSaveRecordFirst);
    }
  }
  TaskLinkClick() {
    //open another task
  }
  applySettings() {
    if (window.localStorage.getItem('language')) {
      this.lang = window.localStorage.getItem('language');
    }
  }
  uploadChange(e: any) {

    let control = this.myForm.controls['fileupload'];

    if (!control && control.status == 'DISABLED') {
      return;
    }

    if (control.invalid) {
      let errors = control.errors;

      for (const key in errors) {
        this.nzMessageService.error(this.g[this._language.lang][errors[key].message]);
      }
    }
    else {
      let existing = this.files.findIndex(f => f.controlName == 'fileupload');
      if (existing > -1) {
        this.files.splice(existing, 1);
      }
      this.files.push({ file: e.target.files[0], controlName: 'fileupload', archiveId: 0, archiveTitle: e.target.files[0].name });
    }
  }
  async viewFile() {
    if (this.files.length == 0) {
      return;
    }
    let id = this.files[0].archiveId;
    let title = this.files[0].archiveTitle;
    let file = this.files[0].file;

    this.nzModalService.create({
      nzMask: true,
      nzClosable: true,
      nzContent: PreviewComponent,
      nzTitle: this.g[this._language.lang].filePreview + title,
      nzWrapClassName: 'preview-modal',
      nzData: {
        id: id,
        title: title,
        file: file,
      },
    });
  }
  getUploaderTitle() {
    //let validators = this.formMetadata.validators.filter(f => f.fieldConfigId == item.fieldId);
    if (this.files.length > 0) {
      return {
        //allowedTypes: validators.find(v => v.pattern?.length > 0).pattern,
        title: this.files[0].archiveTitle,
        hasFile: true
      };
    }
    else {
      return {
        //  allowedTypes: validators.find(v => v.pattern?.length > 0).pattern,
        title: this.g[this._language.lang]['uploadFile'] + ' ...',
        hasFile: false
      };
    }
  }
  async save(isEdit?: boolean) {
    this.loading = true;
    var jobs: IJobListModel[] = [];
    let realdodate = this._toGregorianPipe.transform(this.realDoDate.value, '');
    //******************* start create job */
    let fDate: any, tDate: any, RealToDate: string = '';
    RealToDate = this._toGregorianPipe.transform(this.toDate.value, ''); if (RealToDate == '') { RealToDate = this._toGregorianPipe.transform(this.fromDate.value, ''); }

    let value = this.selectedTypes;
    if (value == null || value == '') { value = 'Daily'; this.toDate.setValue(this.fromDate.value); }
    if (this.toDate.value == null) { this.toDate = this.fromDate; }
    if (this.toHour.value == null) { this.toHour = this.fromHour; }

    //if (!isEdit) {
    if (this.fromDate.value == null) {
      this.nzMessageService.error(this.g[this._language.lang].PleaseSelectStartAndEndDate);
    }
    else {
      let DoDate = this._toGregorianPipe.transform(this.fromDate.value, 'hasTime');
      let sd = new Date(this._toGregorianPipe.transform(this.fromDate.value.toString()));
      fDate = this._toGregorianPipe.transform(this.fromDate.value, '');
      let year = sd.getFullYear();
      if (number(year) < 1600 && this.lang == 'fa') {
        sd = this._toGregorianPipe.transform(sd.toString().replaceAll('-', '/'))
      }
      let ed = new Date(this._toGregorianPipe.transform(this.toDate.value.toString(), 'hasTime'));
      tDate = this._toGregorianPipe.transform(this.toDate.value, '');

      const monthsOfYear = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];
      const daysOfWeek = [
        this.g[this._language.lang].Monday,
        this.g[this._language.lang].Tuesday,
        this.g[this._language.lang].Wednesday,
        this.g[this._language.lang].Thursday,
        this.g[this._language.lang].Friday,
        this.g[this._language.lang].Saturday,
        this.g[this._language.lang].Sunday];

      DoDate = sd.getFullYear() + "-" + (sd.getMonth() + 1).toString().padStart(2, '00') + "-" + sd.getDate().toString().padStart(2, '00');

      switch (value) {
        case 'Daily':
          while (sd <= ed) {
            jobs.push({ id: 0, taskId: 0, doDate: DoDate, fromHour: Number(this.myForm.value.fromHour), toHour: Number(this.myForm.value.toHour), isDelete: false });
            sd.setDate(sd.getDate() + 1);
            DoDate = sd.getFullYear() + "-" + (sd.getMonth() + 1).toString().padStart(2, '00') + "-" + sd.getDate().toString().padStart(2, '00');
            console.log('DoDate -->', DoDate, 'sd --> ', sd);
          }
          break;
        case 'Weekly':
          while (sd <= ed) {
            const dayIndex = sd.getDay();
            const dayName = daysOfWeek[dayIndex];
            if (this.myForm.value.daysWeek.includes(dayName)) {
              jobs.push({ id: 0, taskId: 0, doDate: DoDate, fromHour: Number(this.myForm.value.fromHour), toHour: Number(this.myForm.value.toHour), isDelete: false });

            }
            sd.setDate(sd.getDate() + 1);
            DoDate = sd.getFullYear() + "-" + (sd.getMonth() + 1).toString().padStart(2, '00') + "-" + sd.getDate().toString().padStart(2, '00');
          }
          break;
        case 'Monthly':
          while (sd <= ed) {
            //month name in shamsi date   
            let ShDate = this._toJalaliPipe.transform(sd.getFullYear() + '-' + (sd.getMonth() + 1) + '-' + sd.getDate()).toString();
            const monthIndex = number(ShDate.substring(5, 7));
            const monthName = monthsOfYear[monthIndex - 1];

            if (this.myForm.value.months.includes(monthName)) {
              const dayOfMonth = number(ShDate.substring(8, 10));
              if (this.myForm.value.daysMonth.includes(dayOfMonth.toString())) {
                jobs.push({ id: 0, taskId: 0, doDate: DoDate, fromHour: Number(this.myForm.value.fromHour), toHour: Number(this.myForm.value.toHour), isDelete: false });
              }
            }
            sd.setDate(sd.getDate() + 1);
            DoDate = sd.getFullYear() + "-" + (sd.getMonth() + 1).toString().padStart(2, '00') + "-" + sd.getDate().toString().padStart(2, '00');
          }
          break;
        case 'Yearly':
          while (sd <= ed) {
            let ShDate = this._toJalaliPipe.transform(sd.getFullYear() + '-' + (sd.getMonth() + 1) + '-' + sd.getDate()).toString();
            const monthIndex = number(ShDate.substring(5, 7));
            const monthName = monthsOfYear[monthIndex - 1];

            if (year >= number(this.myForm.value.fromYear) && year <= number(this.myForm.value.toYear)) {
              if (this.myForm.value.months.includes(monthName)) {
                const dayOfMonth = number(ShDate.substring(8, 10));
                if (this.myForm.value.daysMonth.includes(dayOfMonth.toString())) {
                  jobs.push({ id: 0, taskId: 0, doDate: DoDate, fromHour: Number(this.myForm.value.fromHour), toHour: Number(this.myForm.value.toHour), isDelete: false });
                }
              }
              sd.setDate(sd.getDate() + 1);
              DoDate = sd.getFullYear() + "-" + (sd.getMonth() + 1).toString().padStart(2, '00') + "-" + sd.getDate().toString().padStart(2, '00');
            }
          }
          break;
      }
      //******************* End */
      // jobs = new Array(2).fill(null);
      // jobs[0] = {id :0,taskId :0, doDate: '2025-06-06', fromHour: 2, toHour: 22, userId: '2134D3AD-1110-41DD-A727-0EF9B347CB55' ,isDelete:false};
      // jobs[1] = {id :0,taskId :0, doDate: '2025-06-07', fromHour: 2, toHour: 22, userId: '2134D3AD-1110-41DD-A727-0EF9B347CB55' ,isDelete:false};
    }
    //}
    if (!this.myForm.valid) {

      this.nzMessageService.error(this.g[this._language.lang].completeRequiredValues);
      this.loading = false;
      return;
    }
    else {
      if ((!isEdit) && (this.myForm.value.title == null || this.myForm.value.title == "" || this.myForm.value.title == " ")) {
        this.nzMessageService.error(this.g[this._language.lang].pleaseCompleteRrequiredAmount);
        this.loading = false;
        return;
      }
      let reminder = null, title = "", formName = "";

      if (this.myForm.value.reminder != "" && this.myForm.value.reminder != null) {
        reminder = this._toGregorianPipe.transform(this.myForm.value.reminder, 'hasTime').replaceAll('/', '-').replaceAll(' ', 'T');
      }
      if (this.myForm.value.title == null) { title = ""; } else { title = this.myForm.value.title; }
      if (this.myForm.value.formName == null) { formName = ""; } else { formName = this.myForm.value.formName; }

      let id = 0;
      if (this.myForm.value.id != null) { id = number(this.nzModalData.taskId); }

      let RTime = 0, PTime = 0, rt = 'Daily';
      if (!(!this.myForm.value.RealTime)) { RTime = this.myForm.value.RealTime; }
      if (!(!this.myForm.value.PlanTime)) { PTime = this.myForm.value.PlanTime; }
      if (!(!this.myForm.value.lastStatus)) { this.ls = this.myForm.value.lastStatus }
      if (!(!this.RepeatType.value)) { rt = this.RepeatType.value; }

      let m = "", dw = "", dm = "", fy = "", ty = "";
      if (!(!this.myForm.value.months)) { m = this.myForm.value.months.join(','); }
      if (!(!this.myForm.value.daysWeek)) { dw = this.myForm.value.daysWeek.join(','); }
      if (!(!this.myForm.value.daysMonth)) { dm = this.myForm.value.daysMonth.join(','); }
      if (!(!this.myForm.value.fromYear)) { fy = this.myForm.value.fromYear; }
      if (!(!this.myForm.value.toYear)) { ty = this.myForm.value.toYear; }

      const rounded = this.myForm.value.doningPercent;// / 100;

      let resp = await this._Task.request({
        action: isEdit ? this._Task.actions.EditTask : this._Task.actions.AddTask,
        method: isEdit ? ApiMethods.put : ApiMethods.post,
        //body: model
        body: {
          id: id,
          title: title,
          lastStatus: this.ls,
          description: this.myForm.value.description,
          creatorId: "",
          formName: formName,
          reminder: reminder,//this._toGregorianPipe.transform(this.myForm.value.reminder, 'hasTime').replaceAll('/', '-').replaceAll(' ', 'T'),
          userId: this.userId.value?.join('*'),

          PlanTime: PTime,
          RealTime: RTime,
          TaskCategory: this.category.value,
          Priority: this.priority.value,
          RepeatType: this.RepeatType.value,
          DependencyType: this.dependencyType.value,
          DependencyTask: this.dependencyTask.value,
          realDoDate: realdodate,
          fromDate: fDate,
          toDate: RealToDate.toString().substring(0, 10),

          months: m,// this.myForm.value.months.join(','),
          daysWeek: dw,// this.myForm.value.daysWeek.join(','),
          daysMonth: dm,//this.myForm.value.daysMonth.join(','),
          fromYear: fy,// this.myForm.value.fromYear,
          toYear: ty,// this.myForm.value.toYear,
          DoningPercent: rounded,
          jobs: jobs
        }
      }); this.loading = false;
      if (resp.succeed) {
        if (!isEdit) {
          this.saveFiles(resp.data.id);
        } else {
          this.saveFiles(id);
        }
        this._modalRef.close({ refresh: true });
      }
      else {
        if (resp.message.substring(0, 3) == 'msg') {
          console.error('get all error --> ', this.g[this._language.lang][resp.message]);
        } else {
          console.error('get all error --> ', resp.message);
        }
      }
    }
  }
  handelProgress(e, item) {

    let inputValue = parseFloat(e.target.value);

    if (inputValue > 100) {
      e.target.value = 100;
      this.myForm.controls[item].setValue(1);
      return;
    }
    if (inputValue <= 0) {
      e.target.value = 0;
      this.myForm.controls[item].setValue(0);
      return;
    }

    const percent = inputValue / 100;
    const rounded = Math.round(percent * 1000) / 1000;
    this.myForm.controls[item].setValue(rounded);
    this.myForm.controls[item].markAsDirty();
    this.myForm.controls[item].markAsTouched();
  }
  async saveFiles(parentId: any) {
    for (const item of this.files) {
      if (!item.file) {
        continue;
      }
      if (this.archiveCategory.usedStoragePercent
        && ((this.archiveCategory.usedStoragePercent * this.archiveCategory.maxCapacity / 100) + item.file.size > this.archiveCategory.maxCapacity)) {
        this.nzMessageService.error(this.g[this._language.lang].thereIsNotEnoughSpace);
        return;
      }
      if (item.file.size <= this.baseFileSize) {
        let dataToSave = new FormData();
        dataToSave.append('CategoryName', this.formMetadataEntityName
        );
        // file size is less than 8 MB
        dataToSave.append('file', item.file);
        let resp = await this._archive.request<any>({
          action: this._archive.actions.postItemByCategory,
          method: ApiMethods.post,
          body: dataToSave,
          contentType: 'multipart/form-data'
        });
        let archiveId = 0;
        if (resp.succeed) {
          archiveId = resp.data.archiveId;
          //....................save archive related data.....................
          let resp2 = await this._entityArchive.request({
            action: this._entityArchive.actions.saveEntityArchive,
            method: ApiMethods.post,
            body: {
              recordId: parentId,
              archiveId: archiveId,
              entityName: this.formKey,
              formControlName: 'fileuploader',//item.controlName,
              archiveTitle: item.file.name
            }
          }); if (resp2.succeed) {
            this.nzMessageService.success(this.g[this._language.lang].fileUploadedSuccessfully);
          }
          else {
            //this.uploading = true;
            let partCount = Math.floor(item.file.size / this.baseFileSize) + 1;
            console.log('part count --> ', partCount);
            let j = 0;
            for (let i = 0; i < partCount; i++) {
              let chunk = item.file.slice(i * this.baseFileSize, (i + 1) * this.baseFileSize);
              let dataToSave = new FormData();
              dataToSave.append('CategoryName', this.formMetadataEntityName);
              dataToSave.append('Index', i.toString());
              dataToSave.append('chunk', chunk);
              dataToSave.append('totalSize', item.file.size.toString());
              dataToSave.append('chunkName', item.file.name);
              (async (ii, d) => {
                let resp = await this._archive.request({
                  action: this._archive.actions.postLargeItem,
                  method: ApiMethods.post,
                  body: d,
                  contentType: 'multipart/form-data'
                });
                console.log('chunk resp --> ', resp.data, ii, j, (j * 100 / (partCount - 1)));
                this.currentUploadingFileName = dataToSave.get('chunkName').toString();
                this.currentUploadingPercent = +(j * 100 / (partCount - 1)).toFixed(2);

                if (j == partCount - 1) {
                  console.log('it is done...');
                  let joinResp = await this._archive.request({
                    action: this._archive.actions.joinChunks,
                    method: ApiMethods.post,
                    body: {
                      categoryName: this.formMetadataEntityName,
                      chunkName: this.currentUploadingFileName
                    }
                  });
                  console.log('join done. --> ', joinResp.data);
                  let archiveId = joinResp.data.archiveId;
                  //....................save archive related data.....................
                  let entityArchiveResp = await this._entityArchive.request({
                    action: this._entityArchive.actions.saveEntityArchive,
                    method: ApiMethods.post,
                    body: {
                      recordId: parentId,
                      archiveId: archiveId,
                      entityName: this.formKey,
                      formControlName: item.controlName,
                      archiveTitle: item.file.name
                    }
                  });
                  if (entityArchiveResp.succeed) {
                    //this.uploading = false;
                    this.nzMessageService.success(this.g[this._language.lang].fileUploadedSuccessfully);
                  }
                  j++;
                }
              });
            }//i, dataToSave;
          }
        }
        else {
          console.log(resp.error);

          if (!(!resp.message)) {
            this.nzMessageService.error(this.g[this._language.lang].ErrorMessage);
          }
          else {
            this.nzMessageService.error(this.g[this._language.lang][resp.message]);
          }
          console.log('Invalid Extension');
        }
      }
      else {
        this.nzMessageService.error(this.g[this._language.lang].InvalidFileSize);
        console.log('InvalidFileSize');
      }
    }
  }
  async removeFile() {
    if (this.files.length == 0) {
      return;
    }
    let id = this.files[0].archiveId;

    let resp = await this._entityArchive.request({
      action: this._entityArchive.actions.deleteEntityArchive,
      method: ApiMethods.post,
      body: {
        recordId: this.nzModalData.taskId,
        entityName: this.formKey,
        formControlName: 'fileuploader',
      }
    });
    if (resp.succeed) {
      let resp2 = await this._archive.request({
        action: this._archive.actions.deleteArchive,
        method: ApiMethods.delete,
        query: this._archive.encodeQueryData({ id: id })
      });
      // this.loading = false;
      if (resp2.succeed) {
        let index = this.files.findIndex(f => f.controlName == 'fileuploader');
        this.files.splice(index, 1);
      }
      else {
        this.nzMessageService.error(this.g[this._language.lang].notPossibleDeleteFile);
      }
    } else {
      //this.loading = false;
      this.nzMessageService.error(this.g[this._language.lang].notPossibleDeleteFile);
      console.error('remove file error --> ', this.g[this._language.lang][resp.message]);
    }
  }
  IsTimeValid(Time: any) {
    let isValid = /^\d{2}:\d{2}$/.test(Time);
    let isValid2 = /^\d{2}:\d{2}:\d{2}$/.test(Time);
    if (isValid || isValid2) {
      return true;
    } else {
      return false;
    }
  }
  destroyModal(cancel: boolean) {
    this.#modal.destroy(cancel ? null : this.nzModalData);
  }
  async getfile(id: string) {

    let resp = await this._archive.request<Blob>({
      action: this._archive.actions.getItem,
      method: ApiMethods.get,
      query: this._archive.encodeQueryData({ id: id }),
      respType: 'blob'
    });

    if (resp.size >= 0) {
      let file = '';
    }
  }
  async queryOnFiles(parentId: any) {
    let resp = await this._entityArchive.request({
      action: this._entityArchive.actions.queryOnArchives,
      method: ApiMethods.get,
      query: this._entityArchive.encodeQueryData({ entityName: 'Tasks', recordId: parentId })
    });
    if (resp.succeed && resp.data.length > 0) {
      let archivesJson = JSON.parse(resp.data);

      for (const item of archivesJson) {
        this.files.push({
          controlName: 'fileupload',
          file: null,
          archiveId: item.ArchiveId,
          archiveTitle: item.ArchiveTitle
        });
      }
    }
  }
  async checkAccessEdit(id: string) {
    let resp = await this._Task.request({
      action: this._Task.actions.AccessEdit,
      method: ApiMethods.post,
      query: this._Task.encodeQueryData({ Id: id }),
      body: {
        id: id,
      }
    });
    if (resp.succeed) {
      console.log('can edit Task =>' + resp.data);
      this.AccessEdit = true;

      //if yes ---- if no disable 3 field
      if (!resp.data) {
        this.myForm.controls['title'].disable();
        this.myForm.controls['userId'].disable();
        this.myForm.controls['PlanTime'].disable();
        this.myForm.controls['fromDate'].disable();
        this.myForm.controls['toDate'].disable();
        this.myForm.controls['RepeatType'].disable();
        this.myForm.controls['months'].disable();
        this.myForm.controls['daysWeek'].disable();
        this.myForm.controls['daysMonth'].disable();
        this.myForm.controls['fromYear'].disable();
        this.myForm.controls['toYear'].disable();
      }

    } else if (resp.message.substring(0, 3) == '') {
      this.nzMessageService.error(this.g[this._language.lang].ErrorMessage);
    } else {
      this.nzMessageService.error(this.g[this._language.lang][resp.message]);
    }
  }
  async getTaskName() {
    let resp = await this._Task.request({
      action: this._Task.actions.GetAllTask,
      method: ApiMethods.get,
      query: this._Task.encodeQueryData({})
    });
    if (resp.succeed) {
      this.listTaskName = resp.data;

      if (this.nzModalData.id != "0" && this.nzModalData.DependencyTask != 0) {
        this.myForm.controls['dependencyTask'].setValue(this.nzModalData.DependencyTask);
      }
    } else if (resp.message.substring(0, 3) == '') {
      this.nzMessageService.error(this.g[this._language.lang].ErrorMessage);
    }
    else {
      this.nzMessageService.error(this.g[this._language.lang][resp.message]);
    }
  }
  async getFormName() {
    let resp = await this._FormAdminService.request({
      action: this._FormAdminService.actions.getUdtTable,
      method: ApiMethods.get,
      query: this._FormAdminService.encodeQueryData({})
    });
    if (resp.succeed) {
      this.listFormName = resp.data;
      if (this.nzModalData.id != null) {
        this.myForm.controls['formName'].setValue(this.nzModalData.formName.toString());
      }
    } else if (resp.message.substring(0, 3) == '') {
      this.nzMessageService.error(this.g[this._language.lang].ErrorMessage);
    }
    else {
      this.nzMessageService.error(this.g[this._language.lang][resp.message]);
    }
  }
  async getUser() {

    let resp = await this._Auth.request({
      action: this._Auth.actions.getAllUsersForAll,
      method: ApiMethods.get,
      query: this._Auth.encodeQueryData({})
    });
    this.allUsers = resp.data;
    this.getUserSelected();
  }
  async getUserSelected() { 
    if (this.isEdit) {
      for (const user of this.allUsers) {
        this.dataSource.push({
          id: user.id,
          firstname: this.allUsers.find(r => r.id == user.id)?.firstname,
          lastname: this.allUsers.find(r => r.id == user.id)?.lastname,
          checked: false
        });
      }
      //   
      var list: string[] = this.nzModalData.userId.split('*');
      for (const user of list) {
        if (user != '') { 
          if (this.allUsers.find(r => r.id == user)?.userName != 'admin') {
            this.TaskUsers.push({
              id: user,
              firstname: this.allUsers.find(r => r.id == user)?.firstname,
              lastname: this.allUsers.find(r => r.id == user)?.lastname,
              checked: this.allUsers.findIndex(x => x.id == user) > -1
            });
          }
        }
      }

      this.myForm.controls['userId'].setValue(this.TaskUsers.map(r => r.id));
    }
    else {
      for (const user of this.allUsers) {
        this.dataSource.push({
          id: user.id,
          firstname: this.allUsers.find(r => r.id == user.id)?.firstname,
          lastname: this.allUsers.find(r => r.id == user.id)?.lastname,
          checked: false
        });
      }
      //set default 
      if (this.nzModalData.id == null || this.nzModalData.id == '0') {
        let profile = JSON.parse(await this._idb.readData('Profile'));
        let u = JSON.parse(profile[0].jsonData).id;//'EAC67429-F0DF-4B1C-D5AA-08DE19347791';
        //let u = 'EAC67429-F0DF-4B1C-D5AA-08DE19347791';

        this.TaskUsers.push({
          id: u,
          firstname: this.allUsers.find(r => r.id == u)?.firstname,
          lastname: this.allUsers.find(r => r.id == u)?.lastname,
          checked: this.allUsers.findIndex(x => x.id == u) > -1
        });

        this.myForm.controls['userId'].setValue(this.TaskUsers.map(r => r.id));
      }
    }
  }
  async getTaskStatus() {
    let resp = await this._Task.request({
      action: this._Task.actions.GetTaskStatus,
      method: ApiMethods.get,
      //query: this._Task.encodeQueryData({ code: 'TaskStatus' })
    });
    if (resp.succeed) {
      this.listLookupType = resp.data;
      //set default 

      if (resp.data.length > 0) {
        if (this.nzModalData.id == null || this.nzModalData.id == '0') {

          this.myForm.controls['lastStatus'].setValue(resp.data[0].id.toString());
          this.ls = resp.data[0].id;
        }
      }
    }
    else {
      if (resp.message.substring(0, 3) == 'msg') {
        this.nzMessageService.error(this.g[this._language.lang][resp.message]);
      }
    }
  }
  onRepeatTypeChange(value: any) {
    this.selectedTypes = value;
    console.log('Selected value:', value);
    switch (value) {
      case 'Daily':
        this.doRepeat = true;
        this.TypeJobWeekly = false;
        this.TypeJobMonthly = false;
        this.TypeJobYearly = false;
        this.TypeJobTimely = true;
        break;
      case 'Weekly':
        this.doRepeat = true;
        this.TypeJobWeekly = true;
        this.TypeJobMonthly = false;
        this.TypeJobYearly = false;
        this.TypeJobTimely = true;
        break;
      case 'Monthly':
        this.doRepeat = true;
        this.TypeJobMonthly = true;
        this.TypeJobWeekly = false;
        this.TypeJobYearly = false;
        this.TypeJobTimely = true;
        break;
      case 'Yearly':
        this.doRepeat = true;
        this.TypeJobYearly = true;
        this.TypeJobMonthly = true;
        this.TypeJobWeekly = false;
        this.TypeJobTimely = true;
        break;
      case '': this.doRepeat = false; break;
      default: this.doRepeat = false;
    }
  }
}
