import {
  Component,
  EventEmitter,
  Input,
  OnDestroy,
  Output,
  QueryList,
  SimpleChanges,
  ViewChildren,
  inject,
} from '@angular/core';
import {
  AbstractControl,
  FormControl,
  FormGroup,
  ValidationErrors,
  ValidatorFn,
  Validators,
} from '@angular/forms';
import {
  IRoleListModel,
  ParserService,
  AsyncService,
  ArraysService,
  environment,
  BridgeService,
  TestService,
  ApiMethods,
  //indexedDbDataStatus,
  globalization,
  //IDBService,
  IDBCoreTablesService,
  LanguageService,
} from 'common-services';
import {
  FileSizePipe,
  ToGregorianPipe,
  MoneyPipe,
  toJalaliPipe,
  GridSelectComponent,
  Num2LetterPipe,
} from 'common-modules';
import {
  IFieldsMetadata,
  IFormFileModel,
  IFormsMetadata,
  IGetDependentsRequestModel,
  IPrintTemplate,
} from '../../models/data.models';
import { RxwebValidators } from '@rxweb/reactive-form-validators';
import { FormsHttpService } from 'common-services';
import { NzMessageService } from 'ng-zorro-antd/message';
import { NZ_MODAL_DATA, NzModalRef, NzModalService } from 'ng-zorro-antd/modal';
import { UdtService } from '../../services/udt.service';
import { MatrixHttpService } from '../../services/matrix-http.service';
import {
  PreviewComponent,
  EntityArchiveService,
  ArchiveService,
  ArchiveCategoryService,
} from 'shareFormsArchive';
import { FormFlowService } from '../../services/flow.service';
import { DatePipe, KeyValuePipe } from '@angular/common';
import { FlowsService } from '../../services/flows.http.service';
import {
  firstValueFrom,
  ReplaySubject,
  Subscription,
} from 'rxjs';
import { evaluate } from 'mathjs';
import * as math from 'mathjs';
import { RendererComponent } from '../renderer/renderer.component';
import { MatrixComponent } from '../matrix/matrix.component';
import { FormPreviewComponent } from '../form-preview/form-preview.component';
import { LoginService } from '../../services/login.service';
import { MapService } from '../../services/map.service';
import { CodeStructureService } from '../../services/code-structure.service';
import { ManageAttachmentsComponent } from '../manage-attachments/manage-attachments.component';
import { SendEmailModalComponent } from '../sendEmailModal/sendEmailModal.Component';
interface CodeStructureLevel {
  title: string;
  length: string;
  howToNumber: boolean;
  codeStatus: number;
}

@Component({
  selector: 'data-entry',
  templateUrl: 'data-entry.component.html',
  styleUrl: 'data-entry.component.scss',
  providers: [DatePipe],
  standalone: false,
})
export class DataEntryComponent implements OnDestroy {
  exampleFormData: string = '{"companyName": "example company Name"}';

  @Input() hasCleanForm: boolean;
  @Input() hasCopyRecord: boolean;
  g = globalization;
  @Input() formKey: string;
  @Input() myForm: FormGroup = new FormGroup({});
  @Input() constantFilters: any[] = [];
  @Input() formMetadataInput: any = {};
  previewTemplates: any = {};
  IsReadonly: boolean = false;
  readonly _modalRef: any = null;
  readonly modalData: {
    child: any;
    parentId: number;
    flowItem?: any;
    outbox?: boolean;
    tempStatus?: number;
    changedData: any;
    orginalData: any;
    isSys: boolean;
  } = null;
  ngModelBindings: { [key: string]: any } = {};
  printTemplates: IPrintTemplate[] = [];
  //@Output() onTempSaved: EventEmitter<any> = new EventEmitter();
  @Output() afterSave: EventEmitter<any> = new EventEmitter();
  @Output() afterEdit: EventEmitter<any> = new EventEmitter();
  @Output() onFormLoad: EventEmitter<any> = new EventEmitter();
  @Output() editIdToolbox: EventEmitter<any> = new EventEmitter();
  @Output() loadingForm: EventEmitter<any> = new EventEmitter();
  @Output() dependentBatch: EventEmitter<any> = new EventEmitter();
  @ViewChildren(MatrixComponent) matrixComponents!: QueryList<MatrixComponent>;
  @ViewChildren(GridSelectComponent)
  gridSelectComponents!: QueryList<GridSelectComponent>;
  useOffline: boolean = false;
  static tablebridge: any = [];
  formSections: string[];
  showValidationErrors: boolean = false;
  formMetadata: IFormsMetadata = {
    fields: [],
    entityName: '',
    schemaName: '',
    tableName: '',
    validators: [],
    fieldFormations: [],
    specialConstraints: [],
    isSys: false,
  };
  showMap: boolean = false;
  location: any;
  polygan: any;
  mapMood: any;
  mapFormcontrol: any;
  inputLocation: any;
  inputPolygan: any;
  matrices: string[] = [];
  dependents: any = {};
  prevScroll: number = -1;
  files: IFormFileModel[] = [];
  currentUploadingFileName: string = '';
  currentUploadingPercent: number = 0;
  uploading: boolean = false;
  editId: number = 0;
  loading: boolean = false;
  //formTempStatus: number = null;
  specialAccesses: any[] = [];
  specialConstraintResults: any[] = [];
  hasSignCheck: boolean = false;
  fromFlow: boolean = false;
  flowProcessId: string = null;
  flowComment: string = '';
  selfRefFlow: boolean = false;
  roles: IRoleListModel[] = [];
  selectedRoleName: string[] = [];
  testList = [];
  archiveCategory: any = {};
  showSpinner: boolean = false;
  baseFileSize: number = 8 * 1024 * 1024;
  Math: any;
  appSettings = JSON.parse(window.localStorage.getItem('settings'));
  signecher64: string;
  language: any = {};
  signecherArray: Array<any> = [];
  saveMatrixCommand: number = 0;
  refreshMatrixCommand: number = 0;

  isSubForm: boolean = false;
  filteredAutocompleteOptions: { [key: string]: any[] } = {};
  codeStructureFields: any;
  codeStructureData: any;
  codeStructureConfigLevels: CodeStructureLevel[] = [];
  tempTotalCode: string = '';
  firstTimeFlag: boolean = true;
  udtIsEmpty: boolean = false;

  dependentsData: any = [];
  floatDetailed: any = [];

  suggestions: any = [];

  private bridgeSubscription: Subscription;
  constructor(
    private datePipe: DatePipe,
    private _arrays: ArraysService,
    private _fileSizePipe: FileSizePipe,
    private _test: TestService,
    private _formsService: FormsHttpService,
    // private _idb: IDBService,
    private _messageBox: NzMessageService,
    private _bridge: BridgeService,
    private nzModalService: NzModalService,
    private _udtService: UdtService,
    private _matrix: MatrixHttpService,
    private _toGregorianPipe: ToGregorianPipe,
    private _archive: ArchiveService,
    private _archiveCategory: ArchiveCategoryService,
    private _entityArchive: EntityArchiveService,
    private _moneyPipe: MoneyPipe,
    private _toJalaliPipe: toJalaliPipe,
    private _formFlow: FormFlowService,
    private _flowService: FlowsService,
    private _keyValuePipe: KeyValuePipe,
    private mapService: MapService,
    private _parser: ParserService,
    private _Auth: LoginService,
    private _async: AsyncService,
    private _num2LetterPipe: Num2LetterPipe,
    private _codeListService: CodeStructureService,
    public _language: LanguageService,
    private _Storage: IDBCoreTablesService,
    private _modal: NzModalService,
  ) {
    this.bridgeSubscription = this._bridge.subject.subscribe((e: any) => {
      if (e && e.key == 'getForm') {
        this.testList.push(e);
        if (this.formKey == e.data && this.testList.length == 1) {
          this.getForm(true, e.data);
          this.getDependentsBatch(true, e.data);
        }
      }
      if (e && e.key == 'setForm' && this.formKey && this.formKey == e.formKey) {
        this.setForm(e.data);
      } else if (
        e &&
        e.key == 'sync' &&
        this.formMetadata.fields.some(
          (f) => f.formControlName == 'ParentId' && f.dependentTo?.length > 0,
        )
      ) {
        this.synchByServer();
      } else if (
        e &&
        e.key == 'syncChild' &&
        this.formMetadata.fields.some(
          (f) => f.formControlName == 'ParentId' && f.dependentTo?.length > 0,
        )
      ) {
        if (!DataEntryComponent.tablebridge.includes(this.formKey)) {
          DataEntryComponent.tablebridge.push(this.formKey);
          this.synchByServer(e.data);
        } else {
          // setTimeout(() => {
          DataEntryComponent.tablebridge = [];
          // }, 1000);
        }
      }
    });
    try {
      this.modalData = inject(NZ_MODAL_DATA);
      this._modalRef = inject(NzModalRef);
    } catch (error) { }
  }
  ngOnInit() {
    //check Permission Write
    this.CkeckPermission();
    this.applySettings();

    if (this.modalData && this.modalData.parentId && !this.formKey) {
      this.formKey = this.modalData.child.ChildEntity;
      this.getForm(false);
    } else if (
      this.modalData &&
      this.modalData.parentId == 0 &&
      !this.formKey
    ) {
      this.formKey = this.modalData.child.ChildEntity;
      this.getForm(false);
    } else if (this.modalData && this.modalData.flowItem) {
      ///&& this.modalData.flowItem.id.length > 0
      /// get from flow

      if (!this.formKey) {
        this.formKey = this.modalData.flowItem.formName;
        this.fromFlow = this.modalData.flowItem.processId ? true : false;
        this.flowProcessId =
          this.modalData.flowItem.processId?.toString() != undefined
            ? this.modalData.flowItem.processId
            : null;
        this.getForm(false);
        this.selfRefFlow = this.modalData.flowItem.selfRef;

        if (this.selfRefFlow) {
          this.getRoles();
        }
      }
    } else {
      // this.formKey = this.modalData.child.ChildEntity;
      //this.getForm(false);
      // this._flowService.request({
      //     action: this._flowService.actions.GetFlowInfo,
      //     method: ApiMethods.get,
      //     query: this._flowService.encodeQueryData({formKey: this.formKey})
      // }).subscribe(flowInfo => {
      //     if (flowInfo.succeed) {
      //         this.flowProcessId = flowInfo.data.processId
      //     }
      // });
    }

    //..............................
    this.hasCleanForm = this.appSettings.hasCleanForm;
    this.hasCopyRecord = this.appSettings.hasCopyRecord;
  }
  onManageAttachments() {
    if (this.editId > 0) {
      let item = this.myForm.getRawValue();// this.getCurrentItem(this.editId);//this.editId; // this.listOfData.filter(data => this.setOfCheckedId.has(data.id));
      let modal = this._modal.create({
        nzMask: true,
        nzClosable: true,
        nzCloseOnNavigation: true,
        nzMaskClosable: false,
        nzContent: ManageAttachmentsComponent,
        nzTitle: this.g[this._language.lang].manageAttachments,
        nzWrapClassName: 'attachs-modal',
        nzFooter: '   ',
        nzWidth: '80%', // Set the width of the modal
        nzStyle: { height: '80%' }, // Set the height of the modal
      });

      modal.componentInstance.record = item;
      modal.componentInstance.formKey = this.formKey;
      modal.componentInstance.parentId = this.editId;
      modal.componentInstance.isReadonly = this.fromFlow;
      modal.afterClose.subscribe(() => {
        this.ngOnInit();
      });
    }
    else {
      this._messageBox.warning(this.g[this._language.lang].mustSaveRecordFirst);
    }
  }
  filterAutocompleteOptions(controlName: string, value: string): void {

    if (!value || value.trim() === '') {
      // If input is empty, show all options
      this.filteredAutocompleteOptions[controlName] = [
        ...this.dependents[controlName],
      ];
      return;
    }

    const searchTerm = value.toLowerCase();
    const item = this.formMetadata.fields.find(
      (f) => f.formControlName === controlName,
    );

    if (item && this.dependents[controlName]) {
      this.filteredAutocompleteOptions[controlName] = this.dependents[
        controlName
      ].filter((option) => {
        // Search in display field
        const displayValue =
          option[item.dependentDisplay]?.toString().toLowerCase() || '';
        // Also search in value field if needed
        const fieldValue =
          option[item.dependentField]?.toString().toLowerCase() || '';

        return (
          displayValue.includes(searchTerm) || fieldValue.includes(searchTerm)
        );
      });
    }
  }
  sendEmailModal() {
    // let item = this.setOfCheckedId;
    let modal = this._modal.create({
      nzMask: true,
      nzClosable: true,
      nzCloseOnNavigation: true,
      nzMaskClosable: false,
      nzContent: SendEmailModalComponent,
      nzTitle: this.g[this._language.lang].sendEmail,
      nzFooter: '   ',
      nzWidth: '70%', // Set the width of the modal
      nzStyle: { height: '60%' }, // Set the height of the modal
    });

    ;
    modal.componentInstance.recordId = this.editId;
    modal.componentInstance.formKey = this.formKey;

    modal.afterClose.subscribe(() => {
      this.ngOnInit();
    });
  }
  async CkeckPermission() {
    // this._Storage = new StorageService(storageTypes.indexedDb);
    let currentPermissions = JSON.parse(
      await this._Storage.readData('Permissions'),
    );
    //check 'Root','part.Forms.' + formKey + '.Write','part.Forms.' + formKey + '.Full'
    if (
      !(
        currentPermissions[0].jsonData.toString().includes('Root') ||
        currentPermissions[0].jsonData
          .toString()
          .includes('part.Forms.' + this.formKey + '.Write') ||
        currentPermissions[0].jsonData
          .toString()
          .includes('part.Forms.' + this.formKey + '.Full')
      )
    ) {
      //disable form elements
      this.myForm.disable();
    }
  }
  ngAfterViewInit() {
    document
      .querySelector('nz-content .inner-content')
      ?.addEventListener('scroll', (e: any) => {
        let overlay = document.querySelector('.cdk-overlay-pane') as any;
        if (overlay && this.prevScroll > -1) {
          overlay.style.top = `${(this.prevScroll,
            overlay.getBoundingClientRect().top -
            (e.target.scrollTop - this.prevScroll))
            }px`;
          this.prevScroll = e.target.scrollTop;
        }
      });

    this.mapService.currentLocation.subscribe((loc) => {
      this.location = loc;
    });
    this.mapService.currentpolygan.subscribe((poly) => {
      this.polygan = poly;
    });
  }
  ngOnChanges(changes: SimpleChanges) {
    this.getPrintTemplates();
    if (changes['formKey']?.currentValue != changes['formKey']?.previousValue) {
      this.getForm(false);
    }
  }
  applySettings() {
    if (this.appSettings?.useOffline) {
      this.useOffline = true;
    }
  }
  async getPrintTemplates() {
    let resp = await this._udtService.request({
      action: this._udtService.actions.getPrintTemplates,
      method: ApiMethods.get,
      query: this._udtService.encodeQueryData({ entityName: this.formKey }),
    });
    if (resp.succeed) {
      this.printTemplates = resp.data;
    }
  }
  async renderPrint(template: IPrintTemplate, isWord?: boolean) {
    this.loading = true;
    this.loadingForm.emit(1);
    let container = document.createElement('div');
    container.innerHTML = template.templateBody;
    let containerParameters =
      container.innerHTML.match(/\@[a-zA-Z\d\_\.]+/g) || [];

    let tables = container.querySelectorAll('table[data-source]');

    let resp = await this._udtService.request({
      action: this._udtService.actions.getSeperatedQuery,
      method: ApiMethods.post,
      body: {
        templateId: template.id,
        recordId: this.editId,
      },
    });
    this.loading = false;
    this.loadingForm.emit(0);
    if (resp.succeed) {
      let data = JSON.parse(resp.data);
      if (data.length != 0) {
        for (const jsonItem of data) {
          if (jsonItem.entityName == this.formKey) {
            let formData = JSON.parse(jsonItem.jsonText || '[]');
            for (const param of containerParameters) {
              if (formData[0][param.replace('@', '')]) {
                container.innerHTML = container.innerHTML.replaceAll(
                  param,
                  formData[0][param.replace('@', '')],
                );
              }
            }
          } else {
            let childData = JSON.parse(jsonItem.jsonText || '[]');
            let table = container.querySelectorAll(
              `table[data-source="${jsonItem.entityName}"]`,
            );
            if (!table || table.length == 0) {
              continue;
            }
            let tempRow = table[0].querySelectorAll('tr')[1];

            let index = 1;
            for (const childDataItem of childData) {
              let tempRowHtml = tempRow.innerHTML;
              for (const param of containerParameters) {
                if (
                  childDataItem[
                  param
                    .replace(jsonItem.entityName + '.', '')
                    .replace('@', '')
                  ]
                ) {
                  tempRowHtml = tempRowHtml.replaceAll(
                    `${param}`,
                    childDataItem[
                    param
                      .replace(jsonItem.entityName + '.', '')
                      .replace('@', '')
                    ],
                  );
                } else if (param == `@${jsonItem.entityName}.rowNumber`) {
                  tempRowHtml = tempRowHtml.replaceAll(
                    `@${jsonItem.entityName}.rowNumber`,
                    index.toString(),
                  );
                }
              }
              let tr = document.createElement('tr');
              tr.innerHTML = tempRowHtml;
              table[0].querySelector('tbody').append(tr);
              index++;
            }
            tempRow.remove();
          }
        }

        let remainingParameters =
          container.innerHTML.match(/\@[a-zA-Z\d\_\.]+/g);
        if (remainingParameters?.length > 0) {
          for (const param of remainingParameters) {
            container.innerHTML = container.innerHTML.replaceAll(param, '');
          }
        }
        let html = document.createElement('html');
        html.innerHTML = container.innerHTML;
        var newWindow = window.open(
          '',
          'ContentWindow',
          'width=600,height=400',
        );
        newWindow.document.write(container.innerHTML);
        newWindow.document.close();
      }
    }
  }
  getWord(htmlStr: any) {
    var htmlContent = htmlStr;
    var blob = new Blob(['\ufeff', htmlContent], {
      type: 'application/msword',
    });
    var link = document.createElement('a');
    link.href = URL.createObjectURL(blob);
    link.download = 'SampleDocument.doc';
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  }
  printFromHtml(html: string) {
    let printWindow = window.open('', 'PRINT', 'height=1600,width=1400;');
    printWindow.document.body.innerHTML = html;
    printWindow.print();
    printWindow.document.close();
    printWindow.close();
  }
  async signecher(formcontrol?: any, Id?: any) {
    let resp = await this._Auth.request({
      action: this._Auth.actions.getSignecher,
      method: ApiMethods.get,
      query: this._Auth.encodeQueryData({
        UserId: Id ? Id : null,
      }),
    });
    if (resp.succeed) {
      if (!resp.data.signecher) {
        this._messageBox.error(this.g[this._language.lang].NotDefinedForUser);
      } else {
        this.myForm.controls[formcontrol].setValue(resp.data.userId);
        let control = this.myForm.controls[formcontrol];
        control.markAsDirty();
        control.markAsTouched();
        resp.data.control = formcontrol;
        this.signecherArray.push(resp.data);
      }
    } else {
      console.error(this.g[this._language.lang][resp.message]);
    }
  }
  removeSignecher(formcontrol: any) {
    this.signecherArray = this.signecherArray.filter(
      (f) =>
        f.userId != this.myForm.controls[formcontrol].value ||
        f.control != formcontrol,
    );
    this.myForm.controls[formcontrol].setValue(null);
    let control = this.myForm.controls[formcontrol];
    control.markAsDirty();
    control.markAsTouched();
  }
  getSignecher(Id) {
    if (!Id) {
      return null;
    }
    var list = this.signecherArray.find((f) => f.userId == Id);
    if (list.signecher) {
      return list.signecher;
    } else {
      return null;
    }
  }
  async getParent() {
    this.loading = true;
    this.loadingForm.emit(1);
    let _ = await this._test.serverHeartbit(environment.path);
    if (_) {
      let resp = await this._udtService.request({
        action: this._udtService.actions.queryByIdOnUdt,
        method: ApiMethods.post,
        body: {
          entityName: this.modalData.child.ParentEntity,
          id: this.modalData.parentId,
        },
      });
      this.loading = false;
      this.loadingForm.emit(0);

      if (resp.succeed) {
        let data = JSON.parse(resp.data);

        this.setForm(data, true);
        this.myForm.controls[this.modalData.child.COLUMN_NAME].setValue(
          this.modalData.parentId,
        );
      } else {
        this._messageBox.error(this.g[this._language.lang][resp.message]);
      }
    }
  }
  async getCurrentItem(editId) {
    this.loading = true;
    this.loadingForm.emit(1);

    let _ = await this._test.serverHeartbit(environment.path);
    if (_) {
      let resp = await this._udtService.request({
        action: this._udtService.actions.queryOnUdt,
        method: ApiMethods.post,
        body: {
          entityName: this.formKey,
          pageSize: 1,
          pageIndex: 0,
          sorts: [],
          allCols: true,
          hasChildren: this.useOffline,
          filters: [
            {
              key: this.modalData.child.COLUMN_NAME,
              value: this.modalData.parentId.toString(),
            },
          ],
        },
      });
      if (resp.succeed) {
        let data = JSON.parse(resp.data.list || '[]');
        if (resp.data.total > 0) {
          return data;
        } else {
          return null;
        }
      } else {
        return null;
      }
    }
  }
  async getCurrentRecord() {
    this.loading = true;
    this.loadingForm.emit(1);

    let _ = await this._test.serverHeartbit(environment.path);
    if (_) {
      let resp = await this._udtService.request({
        action: this._udtService.actions.queryOnUdt,
        method: ApiMethods.post,
        body: {
          entityName: this.formKey,
          pageSize: 1,
          pageIndex: 0,
          sorts: [],
          allCols: true,
          hasChildren: this.useOffline,
          filters: [
            {
              key: this.modalData.child.COLUMN_NAME,
              value: this.modalData.parentId.toString(),
            },
          ],
        },
      });
      this.loading = false;
      this.loadingForm.emit(0);

      if (resp.succeed) {
        let data = JSON.parse(resp.data.list || '[]');
        if (resp.data.total > 0) {
          this.setForm(data);
        } else {
          this.getParent();
        }
      } else {
        this._messageBox.error(this.g[this._language.lang][resp.message]);
      }
    }
  }
  async getFromFlowRecord() {
    let fromFlowFields = this.formMetadata.fields.filter((f) => f.fromFlow);
    let filters = [];
    for (const f of fromFlowFields) {
      // filters.push({ key: f.formControlName, value: this.modalData.flowItem[f.fromFlow] });
      if (this.modalData.flowItem['Id']) {
        filters.push({
          key: f.baseLink.split('.')[1] + '_Id',
          value: this.modalData.flowItem['Id'],
        });
      } else {
        filters.push({
          key: f.formControlName,
          value: this.modalData.flowItem[f.fromFlow],
        });
      }
      this.myForm.controls[f.formControlName].patchValue(
        this.modalData.flowItem[f.fromFlow],
      );
    }
    if (filters.length == 0) {
      return;
    }
    let baseLink = this.formMetadata.fields
      .filter((f) => f.baseLink && this.modalData.flowItem.formMode == 'Insert')
      .map((f) => f.baseLink);
    this.loading = true;
    this.loadingForm.emit(1);

    let _ = await this._test.serverHeartbit(environment.path);
    if (_) {
      let resp = await this._udtService.request({
        action: this._udtService.actions.queryOnUdt,
        method: ApiMethods.post,
        body: {
          entityName: baseLink?.length > 0 ? baseLink[0] : this.formKey,
          pageSize: 1,
          pageIndex: 0,
          sorts: [],
          allCols: true,
          filters: filters,
          hasChildren: this.useOffline,
        },
      });
      this.loading = false;
      this.loadingForm.emit(1);

      if (resp.succeed) {
        let data = JSON.parse(resp.data.list || '[]');
        if (data.length > 0) {
          this.setForm(data, baseLink?.length > 0);
        }
      } else {
        this._messageBox.error(this.g[this._language.lang][resp.message]);
      }
    }
  }
  setConstantFilters() {
    for (const item of this.constantFilters) {
      let control = this.myForm.controls[item.key.replaceAll('=', '')];
      if (control) {
        control.setValue(item.value);
      }
    }
  }
  async checkHasSign() {
    let refrenceCode: string = this.modalData.flowItem['referenceCode'];
    if (!refrenceCode) {
      return;
    }
    let resp = await this._flowService.request({
      action: this._flowService.actions.hasAccessToSign,
      method: ApiMethods.get,
      query: this._flowService.encodeQueryData({ referenceCode: refrenceCode }),
    });

    if (resp.succeed) {
      this.hasSignCheck = true;
    }
  }
  async getCategory(name) {
    let resp = await this._archiveCategory.request({
      action: this._archiveCategory.actions.getCategories,
      method: ApiMethods.get,
      query: this._archiveCategory.encodeQueryData({ name: name }),
    });
    if (resp.succeed && resp.data.length > 0) {
      this.archiveCategory = resp.data[0];
    }
  }
  async getForm(isindexDb: boolean, tableName?: string) {
    let _ = await this._test.serverHeartbit(environment.path);
    if (_ && this.formKey) {
      let form = await this._formsService.request({
        action: this._formsService.actions.getFormFieldMetadata,
        method: ApiMethods.get,
        query: this._formsService.encodeQueryData({
          TableName: tableName
            ? tableName.split('.')[1]
            : this.formKey.split('.')[1],
          Schema: tableName
            ? tableName.split('.')[0]
            : this.formKey.split('.')[0],
        }),
      });

      if (form.succeed) {
        if (!isindexDb) {
          this.formMetadata = form.data;
          if (
            this.formMetadata.fields.some(
              (f) =>
                f.formControlName == 'ParentId' && f.dependentTo?.length > 0,
            )
          ) {
            this.isSubForm = true;
          }
          this.renderForm();
          if (this.formMetadataInput?.hierarchyKey) {
            this.getUdtCodeStructureFieldsService();
          }

          if (this.modalData && this.modalData.changedData) {
            setTimeout(() => {
              this.myForm.disable();

              this.setForm(JSON.parse(this.modalData.changedData), false, true);
            }, 100);
          }
          if (this.modalData && this.modalData.orginalData) {
            setTimeout(() => {
              this.myForm.disable();

              this.setForm(JSON.parse(this.modalData.orginalData), false);
            }, 100);
          }
          // if (!isindexDb) {
          //   this.formMetadata = form.data;
          //    ;
          //   this.renderForm();
          //   if (this.formMetadataInput?.hierarchyKey) {
          //     this.getUdtCodeStructureFieldsService();
          //   }
          // }
          // if (this.formMetadataInput?.hierarchyKey) {
          //   this.getUdtCodeStructureFieldsService();
          // }
        }
        // let currentMetaData = JSON.parse(
        //   await this._idb.readData(
        //     `${tableName ? tableName : this.formKey}_meta`,
        //   ),
        // );
        // if (currentMetaData && currentMetaData.length > 0) {
        //   await this._idb.truncate(
        //     `${tableName ? tableName : this.formKey}_meta`,
        //   );
        // }
        // this._idb.addData(`${tableName ? tableName : this.formKey}_meta`, {
        //   jsonData: JSON.stringify(form.data),
        //   status: indexedDbDataStatus.stable,
        // });
        if (this.formMetadata.fields.find((f) => f.formControlType == 'file')) {
          this.getCategory(this.formMetadata.entityName);
        }
      } else {
        this._messageBox.error(this.g[this._language.lang][form.message]);
      }
    } else {
      // let currentMetaData = JSON.parse(
      //   await this._idb.readData(`${this.formKey}_meta`),
      // ) as IIndexedDbRecordModel[];
      // if (currentMetaData && currentMetaData.length > 0) {
      //   this.formMetadata = JSON.parse(currentMetaData[0].jsonData);

      //   this.renderForm();
      // }
    }
  }
  emptyMap(controlName) {
    this.myForm.controls[controlName].setValue(null);
  }
  setForm(data: any, fromParent: boolean = false, fromChangeData?: boolean) {
    //   ;
    return new Promise((res, rej) => {
      if (data?.length > 0) {
        for (var key in data[0]) {
          if (data[0].hasOwnProperty(key)) {
            if (
              this.formMetadata.fields.some((f) => f.formControlName == key) ||
              this.formKey.split('.')[1] + '_Id' == key
            ) {
              continue;
            }
            if (
              data[0][key]
              // &&
              // (typeof data[0][key] === 'string' || data[0][key] instanceof String)
            ) {
              var split = key.split('_');
              if (split.length > 1) {
                split.pop();
                let valuePart = split.join('_');
                if (!data[0][valuePart]) {
                  continue;
                }
                let check = data[0][valuePart].toString();
                if (!check.includes('***') && !!data[0][valuePart]) {
                  data[0][valuePart] =
                    `${data[0][valuePart]}***${data[0][key]}`;
                }
              }
            }
          }
        }
        this.resetForm();
        if (!fromParent || data[0][`${this.formKey.split('.')[1]}_Id`]) {
          this.editId = data[0][`${this.formKey.split('.')[1]}_Id`];
          this.editIdToolbox.emit(this.editId);
          this.getSpecialAccess();
        }
        window.setTimeout(() => {
          for (const controlName in this.myForm.controls) {
            let control = this.myForm.controls[controlName];
            let field = this.formMetadata.fields.find(
              (f) => f.formControlName == controlName,
            );
            let controlData =
              data[0][
              field?.fromBase &&
                this.modalData?.flowItem?.formMode == 'Insert'
                ? field.fromBase
                : controlName
              ];
            if (fromChangeData && controlData) {
              field.fieldDescription = this.g[this._language.lang].changedData;
            }
            if (field?.formula) {
              let parameters = field.formula.match(/\@[a-zA-Z\d\_]+/g);
              let hasAgg = /\b(sum|avg|min|max|count|variance)\b/gi.test(
                field.formula,
              );
              let hasDateAdd = /\b(addDate)\b/gi.test(field.formula);
              let hasNumToLet = /numToLet/g.test(field.formula);
              if (!hasAgg) {
                if (hasDateAdd) {
                  this.calculateDateFormula(field);
                } else {
                  this.calculateFormulaValue(field, parameters, hasNumToLet);
                }
                //this.calculateFormulaValue(field, parameters, hasNumToLet);
              } else if (controlData) {
                let format = this.formMetadata.fieldFormations.find(
                  (f) => f.fieldConfigId == field?.fieldId,
                );
                control.setValue(controlData);
                if (!format) {
                  control.setValue(controlData);
                } else {
                  switch (format.formatType) {
                    case 'Money':
                      control.setValue(
                        this._moneyPipe.transform(controlData?.toString()),
                      );
                      break;
                    case 'Gregorian':
                      if (controlData) {
                        control.setValue(new Date(controlData));
                      }
                      break;
                    case 'Jalali':
                      field.formControlType == 'datetime'
                        ? control.setValue(
                          this._toJalaliPipe.transform(
                            controlData,
                            'hasTime',
                          ),
                        )
                        : control.setValue(
                          this._toJalaliPipe.transform(controlData),
                        );
                      break;
                    default:
                      control.setValue(controlData);
                      break;
                  }
                }
              }
              continue;
            }
            if (field?.formControlType == 'json') {
              if (controlData) {
                let data = JSON.parse(controlData);
                for (let index = 0; index < data.length; index++) {
                  this.floatDetailed.push({
                    Type: data[index].Type,
                    Id: data[index].Id,
                    EntityName: data[index].EntityName,
                    Title: data[index].Title,
                  });
                  let setData = `${data[index].Id}***${data[index].Type}***${data[index].EntityName}***${data[index].Title}`;
                  this.ngModelBindings[data[index].EntityName] = setData;
                }
                continue;
              }
            }
            if (
              controlData != undefined &&
              this.formMetadata.fields.find(
                (f) => f.formControlName == controlName,
              )?.dependentTo
            ) {
              if (field.formControlType == 'multiselect') {
                control.setValue(controlData?.split(','));
              } else if (field.formControlType == 'uniqueidentifier') {
                control.setValue(controlData?.toString().toUpperCase());
              } else if (field.formControlType == 'list') {
                if (controlData) {
                  let d = controlData.split('***');
                  //control.setValue(controlData);
                  if (d[0]) {
                    let dataList = this.dependents[field.formControlName]?.find(
                      (t) => t[field.dependentField] == d[0],
                    );
                    if (!dataList) {
                      dataList = {};
                      dataList[field.dependentField] = Number(d[0]);
                      dataList[field.dependentDisplay] = d[1];
                    }
                    //  ;
                    this.onSelectTable(dataList, field);
                  }
                }
              } else if (field.formControlType == 'autocomplete') {
                if (controlData) {
                  let d = controlData.toString().split('***');
                  control.setValue(d[0]);
                }
              } else {
                control.setValue(controlData?.toString());
              }
            } else if (controlData != undefined) {
              let format = this.formMetadata.fieldFormations.find(
                (f) => f.fieldConfigId == field?.fieldId,
              );
              if (!format) {
                control.setValue(controlData);
              } else {
                switch (format.formatType) {
                  case 'Money':
                    control.setValue(
                      this._moneyPipe.transform(controlData?.toString()),
                    );
                    break;
                  case 'Gregorian':
                    if (controlData) {
                      control.setValue(new Date(controlData));
                    }
                    break;
                  case 'Jalali':
                    field.formControlType == 'datetime'
                      ? control.setValue(
                        this._toJalaliPipe.transform(controlData, 'hasTime'),
                      )
                      : control.setValue(
                        this._toJalaliPipe.transform(controlData),
                      );
                    break;
                  case 'Signecher':
                    if (controlData) {
                      this.signecher(controlName, controlData);
                    }

                    break;

                  default:
                    control.setValue(controlData);
                    break;
                }
              }
            }
            if (
              (this.modalData?.flowItem?.formMode &&
                this.modalData.flowItem.formMode == 'Edit' &&
                field?.readOnlyMode == 'edit') ||
              (!this.modalData?.flowItem?.formMode &&
                field?.readOnlyMode == 'edit')
            ) {
              control.disable();
            }
          }

          this.queryOnMatrices(this.editId, data[0].tempStatus != undefined);
          this.queryOnFiles(this.editId);

          if (this.myForm.controls['ParentId']) {
            if (
              this.modalData?.flowItem &&
              (this.modalData.flowItem.parentId ||
                this.modalData.flowItem.parentId == 0)
            ) {
              this.myForm.controls['ParentId'].setValue(
                this.modalData.flowItem.parentId,
              );
            }
            if (
              this.modalData?.flowItem &&
              (this.modalData?.parentId || this.modalData?.parentId == 0)
            ) {
              this.myForm.controls['ParentId'].setValue(
                this.modalData.parentId,
              );
            }
          }

          this.checkStartedFlow(data);

          res(data);
        }, 1000);
      }
    });
  }
  //   validatorField(item){
  //     var result=false;
  //     let validators = this.formMetadata.validators.filter(
  //           (f) => f.fieldConfigId == item.fieldId,
  //         );
  //          for (const v of validators) {
  //           if(v.isRequired){
  //             result= true;
  //           }
  //          }
  //          
  // return result;
  //   }
  //..................................................................................................................
  getSuitableDateFormat(date: Date) {
    return `${date.getFullYear()}-${date.getMonth() + 1
      }-${date.getDate()}T${date.getHours()}:${date.getMinutes()}:${date.getSeconds()}`;
  }
  renderForm() {
    this.formSections = this._arrays.groupBy(
      this.formMetadata.fields.filter((f) => !f.dataEntryHidden),
      'sectionName',
    );
    let controls: any = {};

    for (const item of this.formMetadata.fields) {
      if (item.formControlType != 'matrix') {
        let control = new FormControl();
        if (item.defaultValue) {
          let value = this._parser.parseString(item.defaultValue, null);
          if (item.formControlType == 'uniqueidentifier') {
            control.setValue(value.toUpperCase());
          } else {
            control.setValue(value);
          }
        } else if (item.formControlType == 'multiselect') {
          control.setValue([]);
        } else if (item.formControlType == 'bit') {
          control.setValue(false);
        } else {
          control.setValue('');
        }
        controls[item.formControlName] = control;

        let validators = this.formMetadata.validators.filter(
          (f) => f.fieldConfigId == item.fieldId,
        );

        let appendingValidators: ValidatorFn[] = [];
        for (const v of validators) {
          if (
            v.isRequired &&
            item.formControlType != 'file' &&
            item.formControlType != 'grid'
          ) {
            appendingValidators.push(Validators.required);
          }

          if (v.pattern && item.formControlType != 'file') {
            appendingValidators.push(Validators.pattern(v.pattern));
          } else if (v.pattern && item.formControlType == 'file') {
            appendingValidators.push(
              RxwebValidators.extension({
                extensions: v.pattern.split(';'),
                message:
                  this.g[this._language.lang]['uploadedFileMustOnlyBeOfType'] +
                  v.pattern +
                  this.g[this._language.lang]['be'] +
                  ' !',
              }),
            );
          }
          if (v.maxLength && item.formControlType != 'file') {
            appendingValidators.push(Validators.maxLength(v.maxLength));
          }
          if (v.minLength && item.formControlType != 'file') {
            appendingValidators.push(Validators.minLength(v.minLength));
          }
          if (v.maxLength && item.formControlType != 'file') {
            appendingValidators.push(Validators.maxLength(v.maxLength));
          }
          if (v.maxValue && item.formControlType != 'file') {
            appendingValidators.push(Validators.max(v.maxValue));
          }
          if (v.minValue && item.formControlType != 'file') {
            appendingValidators.push(Validators.min(v.minValue));
          } else if (v.maxLength && item.formControlType == 'file') {
            appendingValidators.push(
              RxwebValidators.fileSize({
                maxSize: v.maxLength,
                message:
                  this.g[this._language.lang]['selectedFileSizeMustMaximum'] +
                  this._fileSizePipe.transform(v.maxLength, 0) +
                  this.g[this._language.lang]['be'] +
                  ' !',
              }),
            );
          }
        }
        if (item.formControlType == 'smallint') {
          appendingValidators.push(
            RxwebValidators.maxNumber({
              value: 32767,
              message:
                this.g[this._language.lang]['maximumNumberCharactersUp32767'],
            }),
          );
        }
        if (item.formControlType == 'int') {
          appendingValidators.push(
            RxwebValidators.maxNumber({
              value: 2147483647,
              message: this.g[this._language.lang]['maximumValueUp2147483647'],
            }),
          );
        }
        if (item.formControlType == 'tinyint') {
          appendingValidators.push(
            RxwebValidators.maxNumber({
              value: 250,
              message: this.g[this._language.lang]['maximumValueUp250'],
            }),
          );
        }
        if (item.formControlType == 'bigint') {
          appendingValidators.push(
            RxwebValidators.maxNumber({
              value: 9223372036854775808,
              message:
                this.g[this._language.lang][
                'maximumValueUp9223372036854775808'
                ],
            }),
          );
        }

        control.setValidators(appendingValidators);
        1
        let ReadGroup = this.readProfile().then((x) => {
          let uniqueGroupIds = [
            ...new Set(
              x.flatMap((item) => {
                let data = JSON.parse(item.jsonData);
                return data.userGroupsId?.split(/[*,]/).map((id) => id.trim());
              }),
            ),
          ];
          let userRoleId = JSON.parse(x[0].jsonData).userRolesId[0];

          if (
            item.isReadOnly ||
            (item.accessByTask &&
              item.accessByTask != this.modalData?.flowItem?.taskId) ||
            this.modalData?.outbox ||
            (item.accessByGroup &&
              !this.hasIntersection(item.accessByGroup, uniqueGroupIds)) ||
            (item.accessByRole && item.accessByRole != userRoleId)
          ) {
            control.disable();
          }
        });
      } else {
        this.matrices.push(item.dependentTo);
      }
    }
    this.getDependentsBatch(false);
    this.formMetadata.fields
      .filter((f) => f.formControlType === 'autocomplete')
      .forEach((item) => {
        this.filteredAutocompleteOptions[item.formControlName] = [];
      });
    this.myForm = new FormGroup(controls);
    this.myForm.addControl(
      `${this.formKey.split('.')[1]}_Id`,
      new FormControl(),
    );

    if (this.modalData?.parentId) {
      let parentField = this.formMetadata.fields.find(
        (f) => f.formControlName == this.modalData.child.COLUMN_NAME,
      );
      if (parentField) {
        let childField = this.formMetadata.fields.find(
          (f) => f.dependentFormControl == parentField.formControlName,
        );
        if (childField) {
          this.selectChange(this.modalData.parentId.toString(), parentField);
        }
        if (!this.modalData.child.ParentEntity) {
          this.myForm.controls[this.modalData.child.COLUMN_NAME].setValue(
            this.modalData.parentId.toString(),
          );
        } else {
          this.getCurrentRecord();
        }
      }
    }
    if (this.modalData?.flowItem) {
      this.getFromFlowRecord();
      //this.checkHasSign();
    }
    if (this.constantFilters?.length > 0) {
      this.setConstantFilters();
    }
    this.prepareFormulaFields();
    this.onFormLoad.emit(this.formMetadata);
  }
  hasIntersection(groupAccess, userGroups) {
    if (!groupAccess) return false;

    let accessGroups = groupAccess
      .toString()
      .split(',')
      .map((g) => g.trim());
    return accessGroups.some((group) => userGroups.includes(group));
  }
  getFilteredOptions(controlName: string, searchValue: string): any[] {
    if (!searchValue || searchValue.trim() === '') {
      return this.dependents[controlName] || [];
    }

    const searchTerm = searchValue.toLowerCase();
    const item = this.formMetadata.fields.find(
      (f) => f.formControlName === controlName,
    );

    if (item && this.dependents[controlName]) {
      return this.dependents[controlName].filter((option) => {
        const displayValue =
          option[item.dependentDisplay]?.toString().toLowerCase() || '';
        const fieldValue =
          option[item.dependentField]?.toString().toLowerCase() || '';

        return (
          displayValue.includes(searchTerm) || fieldValue.includes(searchTerm)
        );
      });
    }

    return [];
  }
  async readProfile() {
    return JSON.parse(await this._Storage.readData('Profile'));
  }
  async getDependentsBatch(isindexDb: boolean, tableName?: string) {

    if (
      this.formMetadata.fields.findIndex(
        (f) => f.dependentTo && f.formControlType != 'matrix',
      ) == -1
    ) {
      return;
    }
    let _ = await this._test.serverHeartbit(environment.path);
    // let entityName=tableName ? tableName.split('.')[0] : this.formKey.split('.')[0]+'.'+ tableName ? tableName.split('.')[1] : this.formKey.split('.')[1]
    let entityName = this.formKey;
    if (_) {
      let resp = await this._formsService.request({
        action: this._formsService.actions.getDependentsBatch,
        method: ApiMethods.post,
        // body: { tableName: tableName ? tableName.split('.')[1] : this.formKey.split('.')[1], Schema: tableName ? tableName.split('.')[0] : this.formKey.split('.')[0] }
        body: { EntityName: entityName },
      });
      if (resp.succeed && resp.data.length > 0) {
        if (!isindexDb) {
          let all = JSON.parse(resp.data);
          for (const dep of all) {
            let formControl = this.formMetadata.fields.filter(
              (f) => f.formControlName == dep.formControlName,
            );
            if (formControl.length > 0 && formControl[0].dependentGroup) {
              let dependentData = JSON.parse(dep.jsonText || '[]');
              let grouped = this._arrays.groupBy(
                dependentData,
                formControl[0].dependentGroup,
              );
              this.dependents[dep.formControlName] = this._keyValuePipe
                .transform(grouped)
                .sort((a: any, b: any) => (a.key == 'undefined' ? 1 : -1));
            } else {
              this.dependents[dep.formControlName] = JSON.parse(
                dep.jsonText || '[]',
              );
            }
            if (
              this.dependents[dep.formControlName].length == 1 &&
              this.dependents[dep.dependentDisplay]
            ) {
              let dependentField = formControl[0].dependentField;
              this.myForm.controls[dep.formControlName].setValue(
                this.dependents[dep.formControlName][0][
                  dependentField
                ].toString() +
                '***' +
                this.dependents[dep.formControlName][0][
                  dep.dependentDisplay
                ].toString(),
              );
            }

            let rawValue = this.dependents[dep.formControlName].find(
              (f) =>
                f[formControl[0].dependentField] ==
                this.myForm.controls[dep.formControlName].value &&
                formControl[0].fieldType != 'autocomplete',
            );
            if (rawValue && formControl[0].fieldType != 'link') {

              this.myForm.controls[dep.formControlName].setValue(
                ['listMultiple', 'multiselect'].indexOf(formControl[0].fieldType) > -1 ?
                  [`${rawValue[formControl[0].dependentField]}`] :
                  `${rawValue[formControl[0].dependentField]}***${rawValue[formControl[0].dependentDisplay]}`
              );
            }
          }
          this.dependentBatch.emit(this.dependents);
        }
        // let currentDependents = JSON.parse(
        //   await this._idb.readData(
        //     `${tableName ? tableName : this.formKey}_deps`,
        //   ),
        // );
        // if (currentDependents && currentDependents.length > 0) {
        //   await this._idb.remove(
        //     `${tableName ? tableName : this.formKey}_deps`,
        //     null,
        //   );
        // }
        // this._idb.addData(`${tableName ? tableName : this.formKey}_deps`, {
        //   jsonData: resp.data,
        //   status: indexedDbDataStatus.stable,
        // });
      }
    } else {
      // let currentDependents = JSON.parse(
      //   await this._idb.readData(`${this.formKey}_deps`),
      // ) as IIndexedDbRecordModel[];
      // if (currentDependents && currentDependents.length > 0) {
      //   let all = JSON.parse(currentDependents[0].jsonData);
      //   for (const dep of all) {
      //     this.dependents[dep.formControlName] = JSON.parse(dep.jsonText);
      //   }
      // }
    }
  }
  getSectionFields(section: any, isGrid): IFieldsMetadata[] {
     
    this.IsReadonly = section[0].isReadOnly;
    if (this.formMetadataInput?.subFormInTab) {
      if (isGrid) {
        return section.filter(
          (s) =>
            (s.accessByTask &&
              !this.modalData?.outbox &&
              s.accessByTask == this.modalData?.flowItem?.taskId) ||
            (!s.accessByTask &&
              !s.dataEntryHidden &&
              s.formControlType == 'grid' &&
              s.formControlType != 'link'),
        ) as IFieldsMetadata[];
      } else {
        return section.filter(
          (s) =>
            (s.accessByTask &&
              !this.modalData?.outbox &&
              s.accessByTask == this.modalData?.flowItem?.taskId) ||
            (!s.accessByTask &&
              !s.dataEntryHidden &&
              s.formControlType != 'grid' &&
              s.formControlType != 'link'),
        ) as IFieldsMetadata[];
      }
    } else {
      return section.filter(
        (s) =>
          (s.formControlType != 'link' &&
            s.accessByTask &&
            !this.modalData?.outbox &&
            s.accessByTask == this.modalData?.flowItem?.taskId) ||
          (s.formControlType != 'link' &&
            !s.accessByTask &&
            !s.dataEntryHidden),
      ) as IFieldsMetadata[];
    }
  }
  getSectionLinks(section: any): IFieldsMetadata[] {

    if (this.formMetadataInput?.subFormInTab) {
      {
        return section.filter(
          (s) =>
            (s.accessByTask &&
              !this.modalData?.outbox &&
              s.accessByTask == this.modalData?.flowItem?.taskId) ||
            (!s.accessByTask &&
              !s.dataEntryHidden &&
              s.formControlType != 'grid' &&
              s.formControlType == 'link'),
        ) as IFieldsMetadata[];
      }
    } else {
      return section.filter(
        (s) =>
          (s.formControlType == 'link' &&
            s.accessByTask &&
            !this.modalData?.outbox &&
            s.accessByTask == this.modalData?.flowItem?.taskId) ||
          (s.formControlType == 'link' &&
            !s.accessByTask &&
            !s.dataEntryHidden),
      ) as IFieldsMetadata[];
    }
  }
  getInputFormat(item: IFieldsMetadata) {
    let format = this.formMetadata.fieldFormations.find(
      (f) => f.fieldConfigId == item.fieldId,
    );
    if (format != undefined && format.formatType == 'Gregorian') {
    }
    return format ? format.formatType : '';
  }
  getInputPatern(item: IFieldsMetadata) {
    let format = this.formMetadata.fieldFormations.find(
      (f) => f.fieldConfigId == item.fieldId,
    );
    return format ? format.pattern : '';
  }
  overlayOpen() {
    this.prevScroll = document.querySelector(
      'nz-content .inner-content',
    )?.scrollTop;
  }

  async getUdtCodeStructureFieldsService() {
    this.loading = true;
    let resp = await this._udtService.request({
      action: this._udtService.actions.getUdtCodeStructureFields,
      method: ApiMethods.get,
      query: this._udtService.encodeQueryData({ entityName: this.formKey }),
    });

    if (resp.succeed) {
      this.loading = false;
      this.codeStructureFields = resp.data;
      await this.getCodeStructureList();
      if (this.codeStructureFields.length <= 0) this.udtIsEmpty = true;
      this.removeLastLevelSelfIds();
    } else {
      this.loading = false;
      if (resp.message.substring(0, 3) == 'msg') {
        this._messageBox.error(this.g[this._language.lang][resp.message]);
      } else {
        this._messageBox.error(resp.message);
      }
    }
    this.removeLastLevelSelfIds();
  }

  async refreshCodeStructureData() {
    this.loading = true;
    await this.getCodeStructureList();
    await this.getUdtCodeStructureFieldsService();
    this.firstTimeFlag = true;
    this.removeLastLevelSelfIds();
    this.loading = false;
  }

  duplicateCodeValidator(): ValidatorFn {
    return (control: AbstractControl): ValidationErrors | null => {
      const selfId = !this.myForm.get('SelfId')?.value
        ? '0***'
        : this.myForm.get('SelfId')?.value.split('***')[0];
      let selectedSelfId = null;
      if (selfId) selectedSelfId = selfId;
      else selectedSelfId = null;

      const enteredCode = this.myForm.get('Code')?.value;
      const duplicate = (this.codeStructureFields || []).some(
        (f) =>
          (f.selfId ?? f.SelfId) == selectedSelfId &&
          (f.code ?? f.Code) == enteredCode,
      );

      if (!duplicate) this.myForm.get('Code')?.setErrors(null);

      return duplicate ? { duplicate: true } : null;
    };
  }

  //TODO: TIMEOUT REMOVE AND REPLACED WITH A PEREFCT SOLUTION
  removeLastLevelSelfIds() {
    if (!this.firstTimeFlag || !this.formMetadataInput?.hierarchyKey) return;
    setTimeout(() => {
      try {
        // Step 1: Collect all IDs from codeStructureFields that should be removed
        const cutoffLevel = this.codeStructureConfigLevels.length - 1;

        const idsToRemove = this.codeStructureFields
          .filter(
            (f) => !(Number(f.levelNo) <= cutoffLevel) || f.isLastLevel == true,
          )
          .map((f) => f.id); // or f.Id depending on your field casing

        if (
          !Array.isArray(this.dependents['SelfId']) ||
          this.dependents['SelfId'].length == 0
        ) {
          console.log('SelfId is missing or empty');
          if (!this.udtIsEmpty) {
            this.removeLastLevelSelfIds();
            return;
          } else console.log('udt Is Empty');
        }

        console.log('SelfId is Okay!...');

        const item: Partial<IFieldsMetadata> = { formControlName: 'SelfId' };

        let selfId = null;
        if (this.myForm.get('SelfId')?.value)
          selfId = this.myForm.get('SelfId')?.value;
        this.selectChange(selfId, item as IFieldsMetadata);
        this.firstTimeFlag = false;

        this.myForm
          .get('CFG_CodeStructure_Id')
          ?.setValue(this.codeStructureData.cfG_CodeStructure_Id, {
            emitEvent: false,
          });
        if (this.codeStructureData.lookup_Id != 456)
          //457 ثابت // شناور 456
          this.myForm.get('IsLastLevel')?.disable({ emitEvent: false });

        this.myForm
          .get('Code')
          ?.setValidators([
            Validators.maxLength(
              Number(this.codeStructureConfigLevels[0].length),
            ),
            this.duplicateCodeValidator(),
          ]);

        // Step 2: Find the dynamic "_Id" column name in dependents['SelfId']
        if (
          Array.isArray(this.dependents['SelfId']) &&
          this.dependents['SelfId'].length > 0
        ) {
          const sample = this.dependents['SelfId'][0];
          const idColumn = Object.keys(sample).find((k) => k.endsWith('_Id'));

          if (idColumn) {
            // Step 3: Filter dependents to remove those IDs
            this.dependents['SelfId'] = this.dependents['SelfId'].filter(
              (row: any) => !idsToRemove.includes(Number(row[idColumn])),
            );
            console.log(this.dependents['SelfId']);
          }
        }
      } catch (error) {
        console.log('!!!ERROR!!!');
        console.log(error);
      }
    }, 1000);
  }

  async getCodeStructureList() {
    let company = localStorage.getItem('company') ?? '4';
    let fiscalYear = localStorage.getItem('fiscalYear') ?? '1404';

    //*******
    // let settings = window.localStorage.getItem('settings');
    // if (!(!settings)){
    //   fiscalYear = JSON.parse(settings).fiscalYear;
    //   company =  JSON.parse(settings).company;
    // }
    //  */

    let resp = await this._codeListService.request({
      action: this._codeListService.actions.GetCodeStructure,
      method: ApiMethods.get,
      query: this._codeListService.encodeQueryData({
        companyId: company,
        fiscalYear: fiscalYear,
        codeListId: this.formMetadataInput.cfG_CodesList_Id,
      }),
    });
    if (resp.succeed) {
      this.codeStructureData = resp.data;
      // Parse the JSON string into a JS object/array
      this.codeStructureConfigLevels = JSON.parse(
        this.codeStructureData.structure,
      ) as CodeStructureLevel[];
    }
  }

  totalCodeSet(value: string) {
    const levelIndex = Number(this.myForm.get('LevelNo')?.value);

    // Lookup the level configuration safely
    const temp = this.codeStructureConfigLevels[levelIndex - 1];
    if (!temp) {
      console.warn('No configuration found for LevelNo: ', levelIndex);
      this._messageBox.error(
        'No configuration found for LevelNo: ' + levelIndex,
      );
      return; // Exit early if config is missing
    }

    // Pad if shorter, otherwise use as-is
    let paddedValue = !!value
      ? value.length < Number(temp.length)
        ? value.padStart(Number(temp.length), '0').toString()
        : value.toString()
      : '0';

    // ✅ Cut paddedValue down to exactly the configured length
    // This prevents user input longer than allowed
    paddedValue = paddedValue.substring(0, Number(temp.length));

    // Update TotalCode with padded and trimmed value
    this.myForm
      .get('TotalCode')
      ?.setValue(`${this.tempTotalCode}${paddedValue}`, { emitEvent: false });

    this.myForm.get('TotalCode').markAsDirty();
    this.myForm.get('TotalCode').markAsTouched();
  }

  nextCodeAutoNumber(levelNo: number, selfId: string) {
    const cfg = this.codeStructureConfigLevels?.[levelNo];
    if (!cfg || !cfg.howToNumber) return null;

    const codeLength = Number(cfg.length);
    if (!Number.isFinite(codeLength) || codeLength <= 0) return null;

    const maxCode = Math.pow(10, codeLength) - 1;

    const fields = Array.isArray(this.codeStructureFields)
      ? this.codeStructureFields
      : [];
    if (fields.length == 0) {
      if (this.udtIsEmpty) {
        this.myForm.get('Code')?.setValue('1', { emitEvent: false });
        return '1';
      }
      console.warn('codeStructureFields is empty or not ready');
      return null;
    }

    // Normalize accessors for casing and types
    const codesForSelfId = fields
      .filter((f) => f.selfId == selfId)
      .map((f) => Number(f.code));

    const set = new Set<number>(codesForSelfId);

    let nextCode: number | null = null;
    for (let i = 1; i <= maxCode; i++) {
      if (!set.has(i)) {
        nextCode = i;
        break;
      }
    }

    if (nextCode != null) {
      this.myForm
        .get('Code')
        ?.setValue(nextCode.toString(), { emitEvent: false });
      return nextCode.toString();
    } else {
      // exhausted or no valid codes in range
      console.warn('No available code in range 1..' + maxCode);
      return null;
    }
  }
  toggle(value: any, item: IFieldsMetadata) {
    if (item.toggle) {
      let parameters = item.toggle.match(/\@[a-zA-Z\d\_]+/g);
      for (const param of parameters) {
        let formulaFields = this.formMetadata.fields.filter(
          (f) => f.formControlName == param.replace('@', ''),
        );
        this.myForm.controls[param.replace('@', '')].setValue(
          formulaFields[0].defaultValue ? formulaFields[0].defaultValue : '0',
        );
      }
    }
  }
  selectChange(value: any, item: IFieldsMetadata) {
    if (item.toggle && value != '0' && value != item.defaultValue) {
      let parameters = item.toggle.match(/\@[a-zA-Z\d\_]+/g);
      for (const param of parameters) {
        let formulaFields = this.formMetadata.fields.filter(
          (f) => f.formControlName == param.replace('@', ''),
        );
        this.myForm.controls[param.replace('@', '')].setValue(
          formulaFields[0].defaultValue ? formulaFields[0].defaultValue : '0',
        );
      }
    }
    if (this.formMetadataInput?.hierarchyKey) {
      if (value == '§') {
        value = '';
        this.tempTotalCode = '';
        this.myForm.get('LevelNo')?.setValue(1, { emitEvent: false });
        this.totalCodeSet(this.myForm.get('Code')?.value);
        this.myForm.get('SeflId')?.setValue(value, { emitEvent: false });
      }
      if (
        item.formControlType === 'autocomplete' &&
        this.dependents[item.formControlName]
      ) {
        this.filteredAutocompleteOptions[item.formControlName] = [
          ...this.dependents[item.formControlName],
        ];
      }
      if (item.formControlName == 'SelfId') {
        if (value) {
          let temp = value.split('***');
          let index = temp[0];
          const title = temp[1];
          const selectedField = this.codeStructureFields.find(
            (f) => f.id == index,
          );
          this.tempTotalCode = selectedField.totalCode;

          const levelNo = selectedField.levelNo + 1;

          if (levelNo >= this.codeStructureConfigLevels.length) {
            this.myForm
              .get('IsLastLevel')
              ?.setValue(true, { emitEvent: false });
            if (this.codeStructureData.lookup_Id == 456)
              //457 ثابت // شناور 456
              this.myForm.get('IsLastLevel')?.disable({ emitEvent: false });
          } else {
            this.myForm
              .get('IsLastLevel')
              ?.setValue(false, { emitEvent: false });
            if (this.codeStructureData.lookup_Id == 456)
              //457 ثابت // شناور 456
              this.myForm.get('IsLastLevel')?.enable({ emitEvent: false });
          }

          this.myForm
            .get('LevelNo')
            ?.setValue(Number(levelNo), { emitEvent: false });

          let res = this.nextCodeAutoNumber(selectedField.levelNo, index);
          this.totalCodeSet(res == null ? this.myForm.get('Code')?.value : res);
          this.myForm
            .get('Code')
            ?.setValidators([
              Validators.maxLength(
                Number(
                  this.codeStructureConfigLevels[selectedField.levelNo].length,
                ),
              ),
              this.duplicateCodeValidator(),
            ]);
        } else {
          let index = null;
          const levelNo = 1;
          this.tempTotalCode = '';
          this.myForm.get('SeflId')?.setValue(index, { emitEvent: false });

          if (levelNo >= this.codeStructureConfigLevels.length) {
            this.myForm
              .get('IsLastLevel')
              ?.setValue(true, { emitEvent: false });
            if (this.codeStructureData?.lookup_Id == 456)
              //457 ثابت // شناور 456
              this.myForm.get('IsLastLevel')?.disable({ emitEvent: false });
          } else {
            this.myForm
              .get('IsLastLevel')
              ?.setValue(false, { emitEvent: false });
            if (this.codeStructureData?.lookup_Id == 456)
              //457 ثابت // شناور 456
              this.myForm.get('IsLastLevel')?.enable({ emitEvent: false });
          }

          this.myForm
            .get('LevelNo')
            ?.setValue(Number(levelNo), { emitEvent: false });

          let res = this.nextCodeAutoNumber(levelNo, index);
          this.totalCodeSet(res == null ? this.myForm.get('Code')?.value : res);
          this.myForm
            .get('Code')
            ?.setValidators([
              Validators.maxLength(
                Number(this.codeStructureConfigLevels[0].length),
              ),
              this.duplicateCodeValidator(),
            ]);
        }
      }
      if (item.formControlName == 'Code') {
        this.totalCodeSet(value);
      }
    }

    let listItem = this.formMetadata.fields.filter(
      (f) => f.showByFormControl == item.formControlName,
    );
    let controlItem = this.formMetadata.fields.find(
      (f) => f.dependentFormControl == item.formControlName,
    );
    var split = [];

    if (value) {
      split = value.toString().split('***');
      // }
      if (listItem.length != 0) {
        for (let index = 0; index < listItem.length; index++) {
          if (listItem[index].showByValue == split[0]) {
            listItem[index].showByValue = value;
          }
        }
      }
    }
    if (item.formControlType == 'json' && value) {
      let temp = value.split('***');
      const index = temp[0];
      const type = temp[1];
      const entityName = temp[2];
      const title = temp[3];
      // null check / initialization
      if (!Array.isArray(this.floatDetailed)) {
        this.floatDetailed = [];
      }

      // find existing entity by EntityName
      const existingIndex = this.floatDetailed.findIndex(
        (item) => item.EntityName === entityName,
      );

      if (existingIndex !== -1) {
        // update existing
        this.floatDetailed[existingIndex].Type = type;
        this.floatDetailed[existingIndex].Id = index;
        this.floatDetailed[existingIndex].EntityName = entityName;
        this.floatDetailed[existingIndex].Title = title;
      } else {
        // insert new
        this.floatDetailed.push({
          Type: type,
          Id: index,
          EntityName: entityName,
          Title: title,
        });
      }
      this.myForm.controls[item.formControlName].markAsDirty();
      this.myForm.controls[item.formControlName].markAsTouched();
    }
    if (!controlItem) {
      return;
    }

    if (split.length == 0 && controlItem.showByValue != null) {
      let controlItemSplit = controlItem.showByValue.split('***');
      split[0] = controlItemSplit[0];
    }
    if (controlItem.fieldType == 'json') {
      let dependentEntity = controlItem.dependentJsonTo;
      let dependentField = controlItem.dependentJsonField;
      let dependentFilter = controlItem.dependentFilter;
      this.getDependentsJson({
        entityName: dependentEntity,
        dependentField: dependentField,
        recordId: value?.split('***')[0],
        dependentFilter: dependentFilter
      });
      return;
    }
    if (!split[0]) {
      split[0] = 'null';
      //return;
    }

    let controlItemList = this.formMetadata.fields.filter(
      (f) => f.dependentFormControl == item.formControlName,
    );

    if (controlItemList.length > 1) {
      for (const element of controlItemList) {
        this.getDependents(
          {
            controlName: element.formControlName,
            dependentDisplay: element.dependentDisplay,
            dependentField: element.dependentField,
            dependentFilter: element.dependentFilter.replaceAll(
              `@${element.dependentFormControl}`,
              split[0],
            ),
            dependentTo: element.dependentTo,
            dependentList: controlItem.dependentList,
          },
          controlItem.formControlType,
        );
      }
    } else {
      this.getDependents(
        {
          controlName: controlItem.formControlName,
          dependentDisplay: controlItem.dependentDisplay,
          dependentField: controlItem.dependentField,
          dependentFilter: controlItem.dependentFilter.replaceAll(
            `@${controlItem.dependentFormControl}`,
            split[0],
          ),
          dependentTo: controlItem.dependentTo,
          dependentList: controlItem.dependentList,
        },
        controlItem.formControlType,
      );
    }
  }
  handelShowValue(data, val, item: IFieldsMetadata) {
    //....................................................................
    let parameters = data.match(/@(\w+)/g);
    let unformattedValues = this.clearFieldFormats();
    for (const p of parameters) {
      let control = unformattedValues[p.replace('@', '')];
      let controlValue =
        control?.toString().indexOf('***') > -1
          ? control.split('***')[0]
          : control;
      if (!!controlValue) {
        data = data.replaceAll(p, `"${controlValue}"`);
      } else {
        data = data.replaceAll(p, `""`);
      }
    }
    data = data.replaceAll('and', '&&').replaceAll('or', '||');
    let result = eval(data);
    //  ;
    return !result;
    //....................................................................

    // var split = data.split('@');
    // var select;
    // if (val && typeof val !== 'boolean') {
    //   select = val ? val.split('***') : '';
    //   if (select[1]) {
    //     val = select[0];
    //   }
    // }
    // if (val != '' && val != null) {
    //   if (split.length > 1) {
    //     var operator = split[1].trim();
    //     var compareValue = split[0].trim();
    //     if (typeof val == 'boolean') {
    //       if (compareValue == `${val}`) {
    //         return false;
    //       } else {
    //         return true;
    //       }
    //     }
    //     var numData;
    //     var numCompareValue;
    //     if (
    //       operator == '>' ||
    //       operator == '>=' ||
    //       operator == '<' ||
    //       operator == '<='
    //     ) {
    //       numData = Number(val.replace(/[, ._]/g, ''));
    //       numCompareValue = Number(compareValue);
    //     }
    //     switch (operator) {
    //       case '>':
    //         var result = numData > numCompareValue;
    //         return !result;
    //       case '>=':
    //         var result = numData >= numCompareValue;
    //         return !result;
    //       case '<':
    //         var result = numData < numCompareValue;
    //         return !result;
    //       case '<=':
    //         var result = numData <= numCompareValue;
    //         return !result;
    //       case '===':
    //         if (val === compareValue) {
    //           return false;
    //         } else {
    //           return true;
    //         }
    //       case '==':
    //         if (val == compareValue) {
    //           return false;
    //         } else {
    //           return true;
    //         }
    //       case '!=':
    //         return !(val != compareValue);
    //       case '!==':
    //         return !(val !== compareValue);
    //       case 'includes':
    //         return !String(val).includes(compareValue);
    //       case 'startsWith':
    //         return !String(val).startsWith(compareValue);
    //       case 'endsWith':
    //         return !String(val).endsWith(compareValue);
    //       case 'exclude':
    //         if (compareValue.includes(',')) {
    //           const values = compareValue.split(',').map((v) => v.trim());
    //           return values.some((v) => val == v);
    //         } else {
    //           return val == compareValue;
    //         }
    //       default:
    //         return data != val;
    //     }
    //   }
    // }

    // if (data != val) {
    //   return true;
    // } else {
    //   return false;
    // }
  }
  async getDependentsJson(input) {
    if (!input.recordId) {
      this.dependentsData = null;
      return;
    }
    let resp = await this._formsService.request({
      action: this._formsService.actions.getDependentsJsonBatch,
      method: ApiMethods.post,
      body: input,
    });
    if (resp.succeed) {
      this.dependentsData = JSON.parse(resp.data);

      this.dependentsData = this.dependentsData.map((item) => {
        if (typeof item.JsonResult === 'string') {
          try {
            item.JsonResult = JSON.parse(item.JsonResult);
          } catch (e) {
            console.error('Invalid JsonResult JSON:', item.JsonResult);
            item.JsonResult = [];
          }
        }
        return item;
      });
    } else {
      this.dependentsData = null;
      return;
    }
  }
  getValueForEditor(formValue: FormGroup) {

    //if we have multi select we should replace ids with Names
    let m = formValue.getRawValue();

    this.formMetadata['fields'].forEach(f => {
      if (f.formControlType == 'percent') {
        let fn = f?.formControlName;
        let fv = formValue?.controls[fn].value;
        m[fn] = (Number(fv) * 100)?.toString() + ' %';
      }
      if (f.formControlType == 'bit') {
        let fn = f?.formControlName;
        let fv = formValue?.controls[fn].value;
        if (fv == true) { m[fn] = 'بله'; }
        else { m[fn] = 'خیر'; }
      }
      if (f.formControlType == 'listMultiple' || f.formControlType == 'list' || f.formControlType == 'multiselect') {
        let fn = f?.formControlName;
        let fv = formValue?.controls[fn].value;
        if (m[fn] != "") {

          let textValues = this.dependents[fn];
          let textValue = "";
          for (let i = 0; i < textValues.length; i++) {
            if (f.formControlType == 'listMultiple' || f.formControlType == 'list' || f.formControlType == 'multiselect') {
              let fvArray = f.formControlType == 'multiselect' ? fv : (fv.toString().substring(1, fv.toString().length - 1)).split(',');
              for (let j = 0; fvArray.length > j; j++) {
                if (textValues[i][f.dependentField] == fvArray[j]) {
                  textValue += textValues[i][f.dependentDisplay] + ' - ';
                }
              }
              //if (textValue.substring(textValue.length - 2, textValue.length) == '- ') { textValue = textValue.substring(0, textValue.length - 2); }
            }
            else {
              if (textValues[i][f.dependentField] == fv) { textValue = textValues[i][f.dependentDisplay]; }
            }
          };
          if (f.formControlType == 'listMultiple' || f.formControlType == 'list' || f.formControlType == 'multiselect') {
            if (textValue.substring(textValue.length - 2, textValue.length) == '- ') { textValue = textValue.substring(0, textValue.length - 2); }
          }
          m[fn] = textValue;
        }
      }
    })

    return m;
  }
  async getDependents(
    data: IGetDependentsRequestModel,
    formControlType?: string,
  ) {
    let _ = await this._test.serverHeartbit(environment.path);
    if (_) {
      this.dependents[data.controlName] = [];
      let resp = await this._formsService.request({
        action: this._formsService.actions.getDependents,
        method: ApiMethods.post,
        body: data,
      });
      if (!resp.data) {
        return;
      }
      this.dependents[data.controlName] = JSON.parse(resp.data);
      if (this.dependents[data.controlName].length == 1) {
        this.myForm.controls[data.controlName].setValue(
          formControlType == 'autocomplete'
            ? this.dependents[data.controlName][0][data.dependentField]
            : this.dependents[data.controlName][0][
              data.dependentField
            ].toString() +
            '***' +
            this.dependents[data.controlName][0][
              data.dependentDisplay
            ].toString(),
        );
      }

      // let currentDependent = JSON.parse(
      //   await this._idb.readData(`${this.formKey}_deps`, JSON.stringify(data)),
      // );
      // if (currentDependent && currentDependent.length > 0) {
      //   await this._idb.remove(`${this.formKey}_deps`, JSON.stringify(data));
      // }

      // this._idb.addData(`${this.formKey}_deps`, {
      //   jsonData: resp.data,
      //   status: indexedDbDataStatus.stable,
      //   request: JSON.stringify(data),
      // });
    } else {
      // let currentDependent = JSON.parse(
      //   await this._idb.readData(`${this.formKey}_deps`, JSON.stringify(data)),
      // );
      // if (currentDependent && currentDependent.length > 0) {
      //   this.dependents[data.controlName] = JSON.parse(
      //     currentDependent[0].jsonData,
      //   );
      // } else {
      this.dependents[data.controlName] = [];
      //}
    }
  }
  getUploaderTitle(item: IFieldsMetadata) {
    let file = this.files.find((f) => f.controlName == item.formControlName);
    let validators = this.formMetadata.validators.filter(
      (f) => f.fieldConfigId == item.fieldId,
    );
    if (file) {
      return {
        allowedTypes: validators.find((v) => v.pattern?.length > 0).pattern,
        title: file.archiveTitle,
        hasFile: true,
      };
    } else {
      return {
        allowedTypes: validators.find((v) => v.pattern?.length > 0).pattern,
        title: this.g[this._language.lang]['uploadFile'] + ' ...',
        hasFile: false,
      };
    }
  }
  uploadChange(e: any, item: IFieldsMetadata) {
    if (e.target.files[0].size == 0) {
      return;
    }
    let control = this.myForm.controls[item.formControlName];
    if (control.status == 'DISABLED') {
      return;
    }
    const extension = control.value?.match(/(?<=\.)[^.\\\/]+$/i)?.[0];
    const isValid = extension && control['validatorConfig']['extension']?.extensions
      .some(ext => ext.toLowerCase() === extension.toLowerCase());
    if (!isValid
    ) {
      control.setErrors({
        ...control.errors,
        customError: {
          message: 'InvalidExtension',
        },
      });
    }
    if (
      control['validatorConfig']['fileSize']?.maxSize < e.target.files[0].size
    ) {
      control.setErrors({
        ...control.errors,
        customError: {
          message: 'InvalidFileSize',
        },
      });
    }

    if (control.invalid) {
      let errors = control.errors;

      for (const key in errors) {
        this._messageBox.error(
          this.g[this._language.lang][errors[key].message],
        );
      }
    } else {
      let existing = this.files.findIndex(
        (f) => f.controlName == item.formControlName,
      );
      if (existing > -1) {
        this.files.splice(existing, 1);
      }
      this.files.push({
        file: e.target.files[0],
        controlName: item.formControlName,
        archiveId: 0,
        archiveTitle: e.target.files[0].name,
      });
    }
  }
  //selectedProduct: any;
  //selectedUserId: number | null = null;

  onSelectTable(data: any, item) {
    if (item.dependentDataField && item.dependentDataList && data) {
      var splitDataField = item.dependentDataField.split(',');
      var splitDataList = item.dependentDataList.split(',');
      for (let index = 0; index < splitDataField.length; index++) {
        if (!!this.dependents[splitDataField[index]]) {
          let fieldInfo = this.formMetadata.fields.find(
            (f) => f.formControlName == splitDataField[index],
          );
          let dependentData = this.dependents[splitDataField[index]].find(
            (f) => f[fieldInfo.dependentField] == data[splitDataList[index]],
          );
          if (!!dependentData) {
            this.myForm.controls[splitDataField[index]].setValue(
              `${dependentData[fieldInfo.dependentField]}***${dependentData[fieldInfo.dependentDisplay]}`,
            );
          }
        } else if (!!data[splitDataList[index]]) {
          this.myForm.controls[splitDataField[index]].setValue(
            data[splitDataList[index]].toString(),
          );
        }
        this.myForm.controls[splitDataField[index]].markAsTouched();
        this.myForm.controls[splitDataField[index]].markAsDirty();
      }
    }
    //this.selectedProduct = data;
    if (data) {
      this.myForm.controls[item.formControlName].setValue(
        data[item.dependentField]?.toString(),
      );

      this.dateChanged(item);
      this.selectChange(data[item.dependentField]?.toString(), item);
    }
    //  this.selectChange(data[item.dependentField].toString(), item);
  }
  onSelectTableMultiple(data: any, item) {
    if (data) {
      var listvalue = [];
      data.forEach((el) => {
        listvalue.push(el[item.dependentField]);
      });
      this.myForm.controls[item.formControlName].setValue(listvalue);
      this.dateChanged(item);
    }
  }
  //grid list
  resetForm() {
    DataEntryComponent.tablebridge = [];
    this.myForm.reset();
    this.dependentsData = [];

    this.editId = 0;
    console.log('editId in dataEntry in resetForm =>', this.editId);
    //hidden send btn
    this.flowProcessId = null;

    this.editIdToolbox.emit(this.editId);
    this.files = [];
    this.getDependentsBatch(false);
    for (const controlName in this.myForm.controls) {
      let control = this.myForm.controls[controlName];
      let field = this.formMetadata.fields.find(
        (f) => f.formControlName == controlName,
      );
      if (
        (this.modalData?.flowItem?.formMode &&
          this.modalData.flowItem.formMode == 'Edit' &&
          field?.readOnlyMode == 'edit') ||
        (!this.modalData?.flowItem?.formMode && field?.readOnlyMode == 'edit')
      ) {
        control.enable();
      }

      if (field?.defaultValue?.length > 0) {
        let value = this._parser.parseString(field.defaultValue, null);
        if (field.formControlType == 'uniqueidentifier') {
          control.setValue(value.toUpperCase());
        } else {
          control.setValue(value);
        }
      }
    }
    this.matrixComponents.forEach((f) => {
      f.clearMatrix();
    });

    this.gridSelectComponents.forEach((f) => {
      f.clearAll();
    });
    if (!!this.myForm.get('CFG_CodeStructure_Id')) {
      this.myForm
        .get('CFG_CodeStructure_Id')
        .setValue(this.codeStructureData.cfG_CodeStructure_Id);
      this.totalCodeSet(this.myForm.get('Code').value);
    }
    this.setConstantFilters();
    if (this.formMetadataInput?.hierarchyKey) {
      this.getUdtCodeStructureFieldsService();
    }
  }
  viewFile(item: IFieldsMetadata) {
    if (this.files.length == 0) {
      return;
    }
    let id = this.files.find(
      (f) => f.controlName == item.formControlName,
    ).archiveId;
    let title = this.files.find(
      (f) => f.controlName == item.formControlName,
    ).archiveTitle;
    let file = this.files.find(
      (f) => f.controlName == item.formControlName,
    ).file;

    let previewModal = this.nzModalService.create({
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
  async removeFile(item: IFieldsMetadata) {
    if (this.files.length == 0) {
      return;
    }
    let id = this.files.find(
      (f) => f.controlName == item.formControlName,
    ).archiveId;
    this.loadingForm.emit(1);
    this.loading = true;
    let resp = await this._entityArchive.request({
      action: this._entityArchive.actions.deleteEntityArchive,
      method: ApiMethods.post,
      body: {
        recordId: this.editId,
        entityName: this.formKey,
        formControlName: item.formControlName,
      },
    });
    if (resp.succeed) {
      let resp2 = await this._archive.request({
        action: this._archive.actions.deleteArchive,
        method: ApiMethods.delete,
        query: this._archive.encodeQueryData({ id: id }),
      });
      this.loading = false;
      this.loadingForm.emit(0);

      if (resp2.succeed) {
        let index = this.files.findIndex(
          (f) => f.controlName == item.formControlName,
        );
        this.files.splice(index, 1);
      } else {
        this._messageBox.error(
          this.g[this._language.lang].notPossibleDeleteFile,
        );
      }
    } else {
      this.loading = false;
      this.loadingForm.emit(0);

      this._messageBox.error(this.g[this._language.lang].notPossibleDeleteFile);
      console.error(
        'remove file error --> ',
        this.g[this._language.lang][resp.message],
      );
    }
  }
  async queryByUdtOnId() {
    return new Promise(async (res, rej) => {
      let resp = await this._udtService.request({
        action: this._udtService.actions.queryByIdOnUdt,
        method: ApiMethods.post,
        body: {
          entityName: this.formKey,
          id: this.editId,
        },
      });
      this.loading = false;
      if (resp.succeed) {
        this.setForm(JSON.parse(resp.data)).then((x) => {
          res(resp.data);
        });
      }
    });
  }
  dateSelect(e: any, item: IFieldsMetadata) {
    let control = this.myForm.controls[item.formControlName];
    control.markAsDirty();
  }
  dateChanged(item: IFieldsMetadata) {
    let control = this.myForm.controls[item.formControlName];
    control.markAsTouched();
    control.markAsDirty();
  }
  async edit(isSync?: boolean) {
    if (!this.checkMatrixValidity()) {
      return;
    }
    //if (this.formTempStatus > 0) {
    // this._idb.removeById(`${this.formKey}_tempSave`, this.editId);
    // for (const m of this.matrices) {
    //   this._idb.remove(
    //     `${this.formKey}_tempSave`,
    //     JSON.stringify({ tableName: m, parentId: this.editId }),
    //   );
    // }
    //this.save();
    //return;
    //}
    // for (const f of this.files) {
    //   if (f.archiveId > 0 && !f.file && f.controlName) {
    //     this.myForm.controls[f.controlName].setValue(`${f.archiveId}`);
    //   }
    // }
    this.checkFiles();
    this.showValidationErrors = this.myForm.invalid;
    if (this.myForm.invalid) {
      this._messageBox.error(this.g[this._language.lang].correctErrorsTryAgain);
      return;
    }
    await this.prepareFormulaFields();
    let editingFields: any[] = [];
    let formData: { [x: string]: any };
    if (!isSync) {
      formData = this.clearFieldFormats();
    } else {
      formData = this.myForm.getRawValue();
    }
    for (const controlName in this.myForm.controls) {
      let control = this.myForm.controls[controlName];
      var fieldItem = this.formMetadata.fields.find(
        (v) => v.formControlName == controlName,
      );

      if (!control.pristine && control.touched && !fieldItem.virtualField) {
        editingFields.push({
          name: controlName,
          value: formData[controlName],
        });
      }
    }
    for (var key in editingFields) {
      if (editingFields.hasOwnProperty(key)) {
        if (
          editingFields[key] &&
          (typeof editingFields[key].value === 'string' ||
            editingFields[key].value instanceof String)
        ) {
          var split = editingFields[key].value.split('***');

          if (split.length == 2) {
            editingFields[`${key}`].value = split[0];
          }
        }
      }
    }
    this.loading = true;
    this.loadingForm.emit(1);

    let results = await this.checkSpecialConstraints('edit', formData);
    if (results) {
      let _ = await this._test.serverHeartbit(environment.path);
      if (_) {
        this.loading = false;
        this.loadingForm.emit(0);

        let resp = await this._udtService.request({
          action: this._udtService.actions.updateUdt,
          method: ApiMethods.put,
          body: {
            columns: editingFields.map((f) => f.name).join('Ɵ'),
            values: editingFields.map((f) => f.value).join('Ɵ'),
            id: this.editId,
            entityName:
              this.formMetadata.schemaName + '.' + this.formMetadata.tableName,
          },
        });
        this.loadingForm.emit(0);
        this.loading = false;
        if (resp.succeed) {
          this.queryByUdtOnId();
          this.saveMatrixCommand++;
          this.saveFiles(this.editId);
          if (resp.message.substring(0, 3) == 'msg') {
            this._messageBox.success(this.g[this._language.lang][resp.message]);
          } else {
            this._messageBox.success(resp.message);
          }

          this.afterEdit.emit();
          this.myForm.markAsPristine();
          this.myForm.markAsUntouched();
        } else {
          if (resp.message.substring(0, 3) == 'msg') {
            this._messageBox.error(this.g[this._language.lang][resp.message]);
          } else {
            this._messageBox.error(resp.message);
          }
        }
      } else {

      }
    }
  }
  closeSubForm(e) {
    this.prepareFormulaFields(true);
  }
  async openSubForm(e) {
    if (!this.editId) {

      return await this.save();
    }
    return true;
  }
  checkMatrixValidity() {
    for (const element of this.matrixComponents) {
      // if (!element.checkRequaierd()) {
      //     this.showValidationErrors = true;
      //     return false;
      // }
      // else {
      this.showValidationErrors = false;
      //}
    }
    return true;
  }
  isRequired(item: IFieldsMetadata) {
    return this.formMetadata.validators.find(
      (v) => v.fieldConfigId == item.fieldId,
    )?.isRequired;
  }
  async checkIsRequaierdSubForm() {
    var result = true;
    var sf = this.formMetadata.fields.filter(
      (f) => f.formControlName.indexOf('Grid') > -1,
    );

    for (var el of sf) {
      var validator = this.formMetadata.validators.filter(
        (f) => f.fieldConfigId == el.fieldId && f.isRequired,
      );
      if (validator?.length > 0) {
        //var splits = el.formControlName.replace('_Grid', '');
        var name = `${el.dependentTo}_tempSave`;
        // let idbResult = await this._idb.readData(name);
        //var data = JSON.parse(idbResult);
        // if (data.length == 0) {
        //   this._messageBox.error(this.g[this._language.lang].pleaseAddSubForm);
        //   result = false;
        // }
      }
    }
    return result;
  }
  async save(isSync?: boolean, data?: any) {
    let subject = new ReplaySubject<number>();
    if (!this.checkMatrixValidity()) {
      //show message and return
      subject.next(null);
      return firstValueFrom(subject);
    }
    var IsRequaierdSubForm = await this.checkIsRequaierdSubForm();
    if (!IsRequaierdSubForm) {
      //show message and return
      // this._messageBox.error(this.g[this._language.lang].forceSaveSubForm);
      subject.next(null);
      return firstValueFrom(subject);
    }
    if (this.modalData?.isSys) {
      //show message and return
      this._messageBox.error(this.g[this._language.lang].NotChangeSystemFile); //['فایل های سیستمی قادر به تغییر یا حذف نیستند']);
      subject.next(null);
      return firstValueFrom(subject);
    }
    this.checkFiles();
    this.showValidationErrors = this.myForm.invalid;
    if (this.myForm.invalid) {
      subject.next(null);
      return firstValueFrom(subject);
    }
    this.loading = true;
    this.loadingForm.emit(1);

    await this.prepareFormulaFields();
    this.myForm.controls[`${this.formKey.split('.')[1]}_Id`].setValue('{{id}}');
    let preparedFormData;
    if (!isSync) {
      preparedFormData = this.clearFieldFormats();
    } else {
      preparedFormData = data;
    }

    if (
      this.formMetadata.fields.some(
        (f) => f.formControlName == 'ParentId' && f.dependentTo?.length > 0,
      ) &&
      preparedFormData.ParentId == ''
    ) {
      preparedFormData.ParentId = 0;
    }
    this.myForm.markAsPristine();
    this.myForm.markAsUntouched();
    for (var key in preparedFormData) {
      if (preparedFormData.hasOwnProperty(key)) {
        var split;
        if (
          preparedFormData[key] &&
          (typeof preparedFormData[key] === 'string' ||
            preparedFormData[key] instanceof String)
        ) {
          split = preparedFormData[key].split('***');
          if (split.length == 2) {
            preparedFormData[`${key}`] = split[0];
          }
        }
      }
    }

    let results = await this.checkSpecialConstraints(
      'insert',
      preparedFormData,
    );
    if (results) {
      let _ = await this._test.serverHeartbit(environment.loginPath);

      if (_) {
        let resp = await this._udtService.request({
          action: this._udtService.actions.createUdt,
          method: ApiMethods.post,
          body: {
            entityName:
              this.formMetadata.schemaName + '.' + this.formMetadata.tableName,
            json: JSON.stringify(preparedFormData),
          },
        });

        if (resp.succeed) {
          this.editId = resp.data;
          console.log('editId in dataEntry in save =>', this.editId);
          //showsend btn
          this.checkStartedFlow(resp.data);

          this.editIdToolbox.emit(this.editId);
          await this._async.wait(300);
          this.saveMatrixCommand++;
          await this._async.wait(300);
          this.saveFiles(this.editId);

          this.loadingForm.emit(0);
          this.loading = false;
          this.afterSave.emit();
          subject.next(this.editId);
          if (
            !this.formMetadata.fields.some(
              (f) =>
                f.formControlName == 'ParentId' && f.dependentTo?.length > 0,
            )
          ) {
            this.saveSubForm(this.editId);
            setTimeout(() => {
              this._bridge.eventCall.next({
                key: 'syncChild',
                data: this.editId,
              });
            }, 200);
          } else {
          }
          if (this.modalData) {
            this._modalRef.destroy(null);
          }
          if (resp.message.substring(0, 3) == 'msg') {
            this._messageBox.success(this.g[this._language.lang][resp.message]);
          } else {
            this._messageBox.success(resp.message);
          }
        } else {

          this.loadingForm.emit(0);
          this.loading = false;
          if (resp.message.substring(0, 3) == 'msg') {
            this._messageBox.error(this.g[this._language.lang][resp.message])
          } else if (resp.data?.field) {
            var findField = this.formMetadata.fields.filter(
              (t) => t.formControlName == resp.data?.field,
            );
            resp.message = resp.message.replace(
              resp.data?.field,
              findField[0].labelTitle,
            );

            this._messageBox.error(resp.message);
          } else {
            this._messageBox.error(resp.message);
          }
        }

        this.queryByUdtOnId();
        if (resp.succeed) {
          return true;
        } else {
          return false;
        }
      }
    }

    if (this.formMetadataInput?.hierarchyKey) {
      await this.refreshCodeStructureData();
    }

    return firstValueFrom(subject);
  }
  saveSubForm(id: number) {
    var sf = this.formMetadata.fields.filter(
      (f) => f.formControlName.indexOf('Grid') > -1,
    );
    sf.forEach(async (el) => {
      // var split = el.formControlName.replace('_Grid', '');
      //
      // var name = `${split}_tempSave`;
      var name = `${el.dependentTo}_tempSave`;
      //let idbResult = await this._idb.readData(name);
      //var data = JSON.parse(idbResult);
      //data.forEach(async (el: { tempKey: number; jsonData: string }) => {
      //this._idb.removeById(name, el.tempKey);
      //var insertData = JSON.parse(el.jsonData);
      //if (insertData.ParentId == 0) {
      // insertData.ParentId = id;
      // await this._idb.addData(name, {
      //   jsonData: JSON.stringify(insertData),
      //   status: indexedDbDataStatus.add,
      // });
      //}
      //});
    });
  }
  getWorkFlowVariable() {
    var model = {};
    model[this.formKey.split('.')[1] + '_Id'] = this.editId;
    let formValue = this.clearFieldFormats();
    for (const key in formValue) {
      let field = this.formMetadata.fields.find(
        (f) => f.formControlName == key,
      );
      if (field?.isWorkFlowVariable == true) {
        if (formValue[key]?.toString().indexOf('***') > -1) {
          model[key] = formValue[key].toString().split('***')[0];
        } else {
          if (field.formControlType == 'bit' && formValue[key] == null) {
            model[key] = false;
          } else {
            model[key] = formValue[key]?.toString();
          }
        }
      }
    }

    return model;
  }
  clearFieldFormats(value?, floatDetailed?) {
    let formValue = value ? value : this.myForm.getRawValue();
    for (const key in formValue) {
      let field = this.formMetadata.fields.find(
        (f) => f.formControlName == key,
      );
      let fieldId = field?.fieldId;
      if (!fieldId) {
        continue;
      }

      if (field.formControlType == 'multiselect' && formValue[key]?.length > 0) {
        formValue[key] = typeof (formValue[key]) == 'string' ? [formValue[key]] : formValue[key];
        formValue[key] = formValue[key].join(',');
      }
      if (
        field.formControlType == 'listMultiple' &&
        formValue[key]?.length > 0
      ) {
        formValue[key] = JSON.stringify(formValue[key]);
      }
      if (
        field.formControlType == 'date' ||
        field.formControlType == 'datetime'
      ) {
        if (!formValue[key] || formValue[key].length == 0) {
          formValue[key] = null;
        } else {
          formValue[key] = this._toGregorianPipe.transform(
            formValue[key],
            field.formControlType == 'datetime' ? 'hasTime' : null,
          );
          //continue;
        }
      }
      if (field.formControlType == 'editor') {
        formValue[key] = formValue[key]?.editor?.getData() || null;
      }
      if (
        field.formControlType == 'uniqueidentifier' &&
        (!formValue[key] || formValue[key].length == 0)
      ) {
        formValue[key] = null;
      }
      if (field.formControlType == 'json') {
        formValue[key] = JSON.stringify(
          floatDetailed ? floatDetailed : this.floatDetailed,
        );
      }
      let format = this.formMetadata.fieldFormations.find(
        (f) => f.fieldConfigId == fieldId,
      );
      if (!format) {
        continue;
      }

      switch (format.formatType) {
        case 'Money':
          if (formValue[key]) {
            formValue[key] = formValue[key].toString().replaceAll(',', '');
          }
          break;
        case 'Gregorian':
          if (!formValue[key] || formValue[key].length == 0) {
            formValue[key] = null;
          } else {
            // formValue[key] = this._toGregorianPipe.transform(formValue[key], field.formControlType == 'datetime' ? 'hasTime' : null)
            if (field.formControlType == 'datetime') {
              const formattedDate = this.datePipe.transform(
                formValue[key],
                'yyyy/MM/dd HH:mm:ss',
              );
              formValue[key] = formattedDate;
            } else {
              const formattedDate = this.datePipe.transform(
                formValue[key],
                'yyyy/MM/dd',
              );
              formValue[key] = formattedDate;
            }
          }
          break;
        // case 'Jalali':
        //     if (!formValue[key] || formValue[key].length == 0) {
        //         formValue[key] = null;
        //     }
        //     else {
        //       formValue[key] = this._toGrgorianPipe.transform(formValue[key], field.formControlType == 'datetime' ? 'hasTime' : null);
        //     }

        //break;
        default:
          break;
      }
    }
    // ;
    return formValue;
  }
  async saveMatrices(parentId) {
    for (const m of this.matrices) {
      let matrixData = this._bridge.invoke(m);
      let resp = await this._matrix.request({
        action: this._matrix.actions.saveMatrix,
        method: ApiMethods.post,
        body: {
          json: JSON.stringify(matrixData),
          tableName: m,
          parentId: parentId,
        },
      });
      if (!resp.succeed) {
        console.error(
          'matrix save error: ',
          this.g[this._language.lang][resp.message],
        );
      }
    }
  }
  //saveTempMatrices(parentId) {
  //for (const m of this.matrices) {
  //let matrixData = this._bridge.invoke(m);
  // this._idb.addData(`${this.formKey}_tempSave`, {
  //   jsonData: JSON.stringify(matrixData),
  //   status: indexedDbDataStatus.add,
  //   request: JSON.stringify({ tableName: m, parentId: parentId }),
  // });
  // }
  //}
  async saveFiles(parentId) {
    for (const item of this.files) {
      if (!item.file) {
        continue;
      }
      if (
        this.archiveCategory.usedStoragePercent &&
        (this.archiveCategory.usedStoragePercent *
          this.archiveCategory.maxCapacity) /
        100 +
        item.file.size >
        this.archiveCategory.maxCapacity
      ) {
        this._messageBox.error(
          this.g[this._language.lang].thereIsNotEnoughSpace,
        );
        return;
      }
      if (item.file.size <= this.baseFileSize) {
        let dataToSave = new FormData();
        dataToSave.append('CategoryName', this.formMetadata.entityName);
        // file size is less than 8 MB
        dataToSave.append('file', item.file);
        let resp = await this._archive.request<any>({
          action: this._archive.actions.postItemByCategory,
          method: ApiMethods.post,
          body: dataToSave,
          contentType: 'multipart/form-data',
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
              formControlName: item.controlName,
              archiveTitle: item.file.name,
            },
          });
          if (resp2.succeed) {
            this._messageBox.success(
              this.g[this._language.lang].fileUploadedSuccessfully,
            );
          } else {
            this.uploading = true;
            let partCount = Math.floor(item.file.size / this.baseFileSize) + 1;

            let j = 0;
            for (let i = 0; i < partCount; i++) {
              let chunk = item.file.slice(
                i * this.baseFileSize,
                (i + 1) * this.baseFileSize,
              );
              let dataToSave = new FormData();
              dataToSave.append('CategoryName', this.formMetadata.entityName);
              dataToSave.append('Index', i.toString());
              dataToSave.append('chunk', chunk);
              dataToSave.append('totalSize', item.file.size.toString());
              dataToSave.append('chunkName', item.file.name);
              async (ii, d) => {
                let resp = await this._archive.request({
                  action: this._archive.actions.postLargeItem,
                  method: ApiMethods.post,
                  body: d,
                  contentType: 'multipart/form-data',
                });
                console.log(
                  'chunk resp --> ',
                  resp.data,
                  ii,
                  j,
                  (j * 100) / (partCount - 1),
                );
                this.currentUploadingFileName = dataToSave
                  .get('chunkName')
                  .toString();
                this.currentUploadingPercent = +(
                  (j * 100) /
                  (partCount - 1)
                ).toFixed(2);

                if (j == partCount - 1) {
                  let joinResp = await this._archive.request({
                    action: this._archive.actions.joinChunks,
                    method: ApiMethods.post,
                    body: {
                      categoryName: this.formMetadata.entityName,
                      chunkName: this.currentUploadingFileName,
                    },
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
                      archiveTitle: item.file.name,
                    },
                  });
                  if (entityArchiveResp.succeed) {
                    this.uploading = false;
                    this._messageBox.success(
                      this.g[this._language.lang].fileUploadedSuccessfully,
                    );
                  }
                  j++;
                }
              };
            } //i, dataToSave;
          }
        } else {
          if (!!resp.message) {
            this._messageBox.error(this.g[this._language.lang].ErrorMessage);
          } else {
            this._messageBox.error(this.g[this._language.lang][resp.message]);
            console.log('Invalid Extension');
          }
        }
      } else {
        this._messageBox.error(this.g[this._language.lang].InvalidFileSize);
        console.log('InvalidFileSize');
      }
    }
  }
  saveTempFiles(parentId) {
    for (const item of this.files) {
      if (!item.file) {
        continue;
      }
      // this._idb.addData(`${this.formKey}_tempFiles`, {
      //   status: indexedDbDataStatus.upload,
      //   fileData: item,
      //   jsonData: JSON.stringify({
      //     parentId: parentId,
      //   }),
      // });
    }
  }

  maxDateValue(item: IFieldsMetadata, isMilady: boolean) {
    let validator = this.formMetadata.validators.filter(
      (f) => f.fieldConfigId == item.fieldId && f.maxVariable,
    );
    if (validator.length > 0) {
      let control = this.myForm.controls[validator[0].maxVariable];
      return control.value;
    } else {
      let actionValidator = this.formMetadata.validators.filter(
        (f) =>
          f.fieldConfigId == item.fieldId && f.actionName == 'MaxServerDate',
      );
      if (actionValidator.length > 0) {
        //.......
        let serverDate = new Date(this.formMetadata.serverDate);
        if (!serverDate) {
          return null;
        } else {
          let maxDate;
          if (isMilady) {
            maxDate = `${serverDate.getFullYear()}-${(
              '0' +
              (serverDate.getMonth() + 1)
            ).slice(-2)}-${('0' + serverDate.getDate()).slice(-2)}`;
          } else {
            maxDate = this._toJalaliPipe.transform(
              `${serverDate.getFullYear()}-${serverDate.getMonth() + 1
              }-${serverDate.getDate()}`,
            );
          }

          return maxDate;
        }
      } else {
        return null;
      }
    }
  }
  minDateValue(item: IFieldsMetadata, isMilady: boolean) {
    let validator = this.formMetadata.validators.filter(
      (f) => f.fieldConfigId == item.fieldId && f.minVariable,
    );
    if (validator.length > 0) {
      let control = this.myForm.controls[validator[0].minVariable];
      return control.value;
    } else {
      let actionValidator = this.formMetadata.validators.filter(
        (f) =>
          f.fieldConfigId == item.fieldId && f.actionName == 'MinServerDate',
      );
      if (actionValidator.length > 0) {
        //.......
        let serverDate = new Date(this.formMetadata.serverDate);
        if (!serverDate) {
          return null;
        } else {
          let minDate;
          if (isMilady) {
            minDate = `${serverDate.getFullYear()}-${(
              '0' +
              (serverDate.getMonth() + 1)
            ).slice(-2)}-${('0' + serverDate.getDate()).slice(-2)}`;
          } else {
            minDate = this._toJalaliPipe.transform(
              `${serverDate.getFullYear()}-${serverDate.getMonth() + 1
              }-${serverDate.getDate()}`,
            );
          }

          return minDate;
        }
      } else {
        return null;
      }
    }
  }
  formatDate(date: Date): string {
    const year = date.getFullYear();
    const month = ('0' + (date.getMonth() + 1)).slice(-2);
    const day = ('0' + date.getDate()).slice(-2);
    return `${year}-${month}-${day}`;
  }
  async queryOnMatrices(parentId, fromTemp?: boolean) {
    for (const m of this.matrices) {
      if (fromTemp) {
        //let current = JSON.parse(
        // await this._idb.readData(
        //   `${this.formKey}_tempSave`,
        //   JSON.stringify({ tableName: m, parentId: parentId }),
        // ),
        ///);

        // if (current && current.length > 0) {
        //   let data = current[0].jsonData;

        //   this._bridge.eventCall.next({
        //     key: m,
        //     data: JSON.parse(data),
        //   });
        // }

        return;
      }
    }
    this.refreshMatrixCommand++;
  }
  async queryOnFiles(parentId) {
    if (
      this.formMetadata.fields.findIndex((f) => f.formControlType == 'file') ==
      -1
    ) {
      return;
    }

    // this._idb.readObjectData(`${this.formKey}_tempFiles`).then((x: any) => {
    //   let tempFiles = x;
    //   for (const fileItem of tempFiles) {
    //     this.files.push(fileItem.fileData);
    //     this._idb.removeById(`${this.formKey}_tempFiles`, fileItem.tempKey);
    //   }
    // });

    let resp = await this._entityArchive.request({
      action: this._entityArchive.actions.queryOnArchives,
      method: ApiMethods.get,
      query: this._entityArchive.encodeQueryData({
        entityName: this.formKey,
        recordId: parentId,
      }),
    });
    if (resp.succeed && resp.data.length > 0) {
      let archivesJson = JSON.parse(resp.data);

      for (const item of archivesJson) {
        this.files.push({
          controlName: item.FormControlName,
          file: null,
          archiveId: item.ArchiveId,
          archiveTitle: item.ArchiveTitle,
        });
        this.myForm.controls[item.FormControlName].setValue('');
      }
    }
  }

  async synchByServer(parentId?: number) {
    // let _ = await this._test.serverHeartbit(environment.path);
    // if (_) {
    //   // let tempData = JSON.parse(
    //   //   await this._idb.readData(`${this.formKey}_tempSave`),
    //   // );
    //   for (let index = 0; tempData.length > index; index++) {
    //     switch (tempData[index].status) {
    //       case indexedDbDataStatus.add:
    //         this.myForm.patchValue(JSON.parse(tempData[index].jsonData));
    //         if (parentId > 0) {
    //           // let idParent = JSON.parse(tempData[index].jsonData);
    //           this.myForm.controls['ParentId'].setValue(parentId);
    //         }

    //         let tempFiles = (await this._idb.readObjectData(
    //           `${this.formKey}_tempFiles`,
    //         )) as any;
    //         for (const fileItem of tempFiles) {
    //           this.files.push(fileItem.fileData);
    //           this._idb.removeById(
    //             `${this.formKey}_tempFiles`,
    //             fileItem.tempKey,
    //           );
    //         }
    //         this.queryOnMatrices(tempData[index].tempKey, true);
    //         console.log('before save ... ', new Date());
    //         let _s = await this.save(
    //           true,
    //           JSON.parse(tempData[index].jsonData),
    //         );
    //         console.log('after save ... ', _s, new Date());
    //         if (_s) {
    //           this._idb.removeById(
    //             `${this.formKey}_tempSave`,
    //             tempData[index].tempKey,
    //           );
    //           for (const m of this.matrices) {
    //             this._idb.remove(
    //               `${this.formKey}_tempSave`,
    //               JSON.stringify({
    //                 tableName: m,
    //                 parentId: tempData[index].tempKey,
    //               }),
    //             );
    //           }
    //         }

    //         break;
    //       case indexedDbDataStatus.update:
    //         let updatingData = JSON.parse(tempData[index].jsonData);
    //         let tempFilesUpdate = (await this._idb.readObjectData(
    //           `${this.formKey}_tempFiles`,
    //         )) as any;
    //         for (const fileItem of tempFilesUpdate) {
    //           this.files.push(fileItem.fileData);
    //           this._idb.removeById(
    //             `${this.formKey}_tempFiles`,
    //             fileItem.tempKey,
    //           );
    //         }
    //         this.queryOnMatrices(tempData[index].tempKey, true);
    //         //................
    //         let resp = await this._udtService.request({
    //           action: this._udtService.actions.updateUdt,
    //           method: ApiMethods.put,
    //           body: updatingData,
    //         });
    //         this.loading = false;
    //         this.loadingForm.emit(0);

    //         if (resp.succeed) {
    //           this.saveMatrices(this.editId);
    //           this.saveFiles(this.editId);
    //           this._messageBox.success(
    //             this.g[this._language.lang][resp.message],
    //           );
    //           this.afterEdit.emit();
    //         } else {
    //           this._messageBox.error(this.g[this._language.lang][resp.message]);
    //         }
    //         //................
    //         this._idb.removeById(
    //           `${this.formKey}_tempSave`,
    //           tempData[index].tempKey,
    //         );
    //         for (const m of this.matrices) {
    //           this._idb.remove(
    //             `${this.formKey}_tempSave`,
    //             JSON.stringify({
    //               tableName: m,
    //               parentId: tempData[index].tempKey,
    //             }),
    //           );
    //         }
    //         break;
    //       case indexedDbDataStatus.delete:
    //         break;
    //       default:
    //         break;
    //     }
    //   }
    // } else {
    //   this._messageBox.error(this.g[this._language.lang].serverCannotAccessed);
    // }
  }

  modalClose() {
    this.uploading = false;
  }
  //...................................................................................
  async rejectFlow() {
    try {
      if (this.modalData.flowItem.isCamundaTask) {
        if (this.modalData.flowItem.formMode == 'Edit' || this.editId > 0) {
          this.edit();
        } else if (this.modalData.flowItem.formMode == 'Insert') {
          let _ = await this.save();
          let __ = await this.queryByUdtOnId();
        }
        this.loadingForm.emit(1);
        this.loading = true;
        var model = {
          taskId: this.modalData.flowItem.taskId,
          approvalDecision: '0',
          formData: JSON.stringify(this.getWorkFlowVariable()),
          referenceCode: this.myForm.controls['IndicatorCode'].value
        };
        let resp = await this._flowService.request({
          action: this._flowService.actions.CComplete,
          method: ApiMethods.post,
          body: model,
        });
        this.loadingForm.emit(0);
        this.loading = false;

        if (!resp.succeed) {
          this._messageBox.error(this.g[this._language.lang][resp.message]);
          this._modalRef.destroy(null);
          return;
        }
        if (resp.succeed) {
          this._messageBox.success(this.g[this._language.lang][resp.message]);
          this._modalRef.destroy(null);
          return;
        }
      } else {
        let resp = await this._formFlow.resumeFlow(
          this.modalData.flowItem['referenceCode'],
          this._formFlow.decisions.reject,
          this.flowComment,
          this.selectedRoleName.join(','),
          JSON.stringify(this.myForm.getRawValue()),
        );
        this.loadingForm.emit(0);
        this.loading = false;
        if (this.modalData.flowItem.formMode == 'Edit' || this.editId > 0) {
          this.edit();
        } else if (this.modalData.flowItem.formMode == 'Insert') {
          this.save();
        }
        if (!resp) {
          this._messageBox.error(
            this.g[this._language.lang][resp.message].join('    '),
          );
          this._modalRef.destroy(null);
          return;
        }
        this.loadingForm.emit(0);
        this.loading = false;
        this._modalRef.destroy(null);
      }
    } catch (e: any) {
      this.loadingForm.emit(0);
      this.loading = false;
      if (this.modalData) {
        this._modalRef.destroy(null);
      }
    }
  }
  async approveFlow() {
    this.checkFiles();
    this.showValidationErrors = this.myForm.invalid;
    if (this.myForm.invalid) {
      return;
    }

    if (this.modalData.flowItem.isCamundaTask) {
      if (this.modalData.flowItem.formMode == 'Edit' || this.editId > 0) {
        this.edit();
      } else if (this.modalData.flowItem.formMode == 'Insert') {
        let _ = await this.save();
        let __ = await this.queryByUdtOnId();
      }
      this.loadingForm.emit(1);
      this.loading = true;
      var model = {
        taskId: this.modalData.flowItem.taskId,
        approvalDecision: '1',
        formData: JSON.stringify(this.getWorkFlowVariable()),
        referenceCode: this.myForm.controls['IndicatorCode'].value
      };
      let resp = await this._flowService.request({
        action: this._flowService.actions.CComplete,
        method: ApiMethods.post,
        body: model,
      });
      this.loadingForm.emit(0);
      this.loading = false;

      if (!resp.succeed) {

        this._messageBox.error(this.g[this._language.lang][resp.message]);
        this._modalRef.destroy(null);
        return;
      }
      if (resp.succeed) {

        this._messageBox.success(this.g[this._language.lang][resp.message]);
        this._modalRef.destroy(null);
        return;
      }
    } else {
      if (!this.hasSignCheck) {
        let resp = await this._formFlow.resumeFlow(
          this.modalData.flowItem['referenceCode'],
          this._formFlow.decisions.accept,
          this.flowComment,
          this.selectedRoleName.join(','),
          JSON.stringify(this.getWorkFlowVariable()),
        );
        this.loadingForm.emit(0);
        this.loading = false;
        if (this.modalData.flowItem.formMode == 'Edit' || this.editId > 0) {
          this.edit();
        } else if (this.modalData.flowItem.formMode == 'Insert') {
          this.save();
        }
        if (!resp) {

          this._messageBox.error(
            this.g[this._language.lang][resp.message].join('    '),
          );
          // this._modalRef.destroy(null);
          // return;
        } else {
          this.loadingForm.emit(0);
          this.loading = false;
          this._modalRef.destroy(null);
        }
      } else {
        let refrenceCode: string = this.modalData.flowItem['referenceCode'];
        let resp = await this._flowService.request({
          action: this._flowService.actions.sign,
          method: ApiMethods.get,
          query: this._flowService.encodeQueryData({
            referenceCode: refrenceCode,
          }),
        });
        this.loadingForm.emit(0);
        this.loading = false;
        if (!resp.succeed) {

          this._messageBox.error(this.g[this._language.lang][resp.message]);
          this._modalRef.destroy(null);
          return;
        }
        if (resp.succeed) {

          this._messageBox.success(this.g[this._language.lang][resp.message]);
          this._modalRef.destroy(null);
          return;
        }
      }
    }
  }
  async rejectForEditFlow() {
    this.checkFiles();
    this.showValidationErrors = this.myForm.invalid;
    if (this.myForm.invalid) {
      return;
    }

    if (this.modalData.flowItem.isCamundaTask) {
      if (this.modalData.flowItem.formMode == 'Edit' || this.editId > 0) {
        this.edit();
      } else if (this.modalData.flowItem.formMode == 'Insert') {
        let _ = await this.save();
        let __ = await this.queryByUdtOnId();
        //    ;
      }
      //   ;
      //
      this.loadingForm.emit(1);
      this.loading = true;
      var model = {
        taskId: this.modalData.flowItem.taskId,
        approvalDecision: '2',
        formData: JSON.stringify(this.getWorkFlowVariable()),
        formKey: this.formKey,
        referenceCode: this.myForm.controls['IndicatorCode'].value
      };
      let resp = await this._flowService.request({
        action: this._flowService.actions.CComplete,
        method: ApiMethods.post,
        body: model,
      });
      this.loadingForm.emit(0);
      this.loading = false;

      if (!resp.succeed) {
        this._messageBox.error(this.g[this._language.lang][resp.message]);
        this._modalRef.destroy(null);
        return;
      }
      if (resp.succeed) {
        this._messageBox.success(this.g[this._language.lang][resp.message]);
        this._modalRef.destroy(null);
        return;
      }
    } else {
      if (!this.hasSignCheck) {
        let resp = await this._formFlow.resumeFlow(
          this.modalData.flowItem['referenceCode'],
          this._formFlow.decisions.rejectFroEdit,
          this.flowComment,
          this.selectedRoleName.join(','),
          JSON.stringify(this.getWorkFlowVariable()),
        );
        this.loadingForm.emit(0);
        this.loading = false;
        if (this.modalData.flowItem.formMode == 'Edit' || this.editId > 0) {
          this.edit();
        }
        if (!resp) {
          this._messageBox.error(
            this.g[this._language.lang][resp.message].join('    '),
          );
          // this._modalRef.destroy(null);
          // return;
        } else {
          this.loadingForm.emit(0);
          this.loading = false;
          this._modalRef.destroy(null);
        }
      } else {
        let refrenceCode: string = this.modalData.flowItem['referenceCode'];
        let resp = await this._flowService.request({
          action: this._flowService.actions.sign,
          method: ApiMethods.get,
          query: this._flowService.encodeQueryData({
            referenceCode: refrenceCode,
          }),
        });
        this.loadingForm.emit(0);
        this.loading = false;
        if (!resp.succeed) {
          this._messageBox.error(this.g[this._language.lang][resp.message]);
          this._modalRef.destroy(null);
          return;
        }
        if (resp.succeed) {
          this._messageBox.success(this.g[this._language.lang][resp.message]);
          this._modalRef.destroy(null);
          return;
        }
      }
    }
  }
  async startFlow(CamundaId?) {
    var IsRequaierdSubForm = await this.checkIsRequaierdSubForm();
    IsRequaierdSubForm = false;
    if (!IsRequaierdSubForm) {
      this.loadingForm.emit(1);
      this.loading = true;
      //this.getWorkFlowVariable();

      try {
        if (CamundaId) {
          var model = {
            referenceCode: this.myForm.controls['IndicatorCode'].value,
            formKey: this.formKey,
            proccessKey: this.formMetadataInput.workFlowCode,
            formData: JSON.stringify(this.getWorkFlowVariable()),
            recordId: this.editId
          };
          let flowResp = await this._flowService.request({
            action: this._flowService.actions.CStart,
            method: ApiMethods.post,
            body: model,
          });

          if (flowResp.succeed) {
            if (flowResp.data?.processId) {
              this._udtService.request({
                action: this._udtService.actions.updateUdt,
                method: ApiMethods.put,
                body: {
                  columns: 'ProcessId',
                  values: `${flowResp.data?.processId}`,
                  id: this.editId,
                  entityName:
                    this.formMetadata.schemaName +
                    '.' +
                    this.formMetadata.tableName,
                },
              });
            }
            this._messageBox.success(this.g[this._language.lang].msg24);
            if (this.modalData) {
              this._modalRef.destroy(null);
            }
          } else {
          }
          this.loading = false;
          return;
        }

        let flowResp = await this._formFlow.startFlow(
          this.formKey,
          null,
          this.selectedRoleName.join(','),
          JSON.stringify(this.getWorkFlowVariable()),
        );
        if (flowResp) {
          this.loadingForm.emit(0);
          this.loading = false;
          for (const f of this.formMetadata.fields) {
            if (f.fromFlow && f.fromFlow.length > 0) {
              this.myForm.controls[f.formControlName].setValue(
                flowResp.data[f.fromFlow],
              );
              this.myForm.controls[f.formControlName].markAsTouched();
              this.myForm.controls[f.formControlName].markAsDirty();
            }
          }
          this.edit();
          if (this.modalData) {
            this._modalRef.destroy(null);
          }
        } else {
          this.loadingForm.emit(0);
          this.loading = false;
          if (this.modalData) {
            this._modalRef.destroy(null);
          }
        }
      } catch (e: any) {
        this.loadingForm.emit(0);
        this.loading = false;
        if (this.modalData) {
          this._modalRef.destroy(null);
        }
      }
    }
  }
  async getRoles() {
    let resp = await this._Auth.request({
      action: this._Auth.actions.getAllRoles,
      method: ApiMethods.get,
    });
    if (resp.succeed) {
      this.roles = resp.data;
    }
  }
  async checkStartedFlow(data) {
    let refCode = '';

    if (this.formMetadata.fields.find((f) => f.fromFlow) && data.length > 0) {
      refCode =
        data[0][
        this.formMetadata.fields.find((f) => f.fromFlow).formControlName
        ];
    } else if (data > 0) {
      refCode = '';
    }
    if (
      (this.formMetadata.fields.find((f) => f.fromFlow) && data.length > 0) ||
      data > 0
    ) {
      let isStartedResp = await this._flowService.request({
        action: this._flowService.actions.IsStarted,
        method: ApiMethods.get,
        query: this._flowService.encodeQueryData({
          formKey: this.formKey,
          refCode: refCode,
        }),
      });
      if (isStartedResp.succeed) {
        this.flowProcessId = isStartedResp.data.processId.toString();
        this.selfRefFlow = isStartedResp.data.selfRef;
        if (this.selfRefFlow) {
          this.getRoles();
        }
      } else {
        //this.flowProcessId = null;
      }
    }
  }

  //..................................................................................................
  async getSpecialAccess() {
    let resp = await this._formsService.request({
      action: this._formsService.actions.getSpecialAccess,
      method: ApiMethods.post,
      body: {
        formKey: this.formKey,
        recordId: this.editId,
      },
    });
    if (resp.succeed) {
      let data = JSON.parse(resp.data || '[]');
      this.specialAccesses = data;
    } else {
      this.loadingForm.emit(0);
      this.loading = false;
      console.error('special access error --> ', resp);
    }
  }
  checkSpecialAccess(key: string) {
    if (this.specialAccesses.length == 0) {
      return true;
    } else if (
      !this.specialAccesses.find((s) => s.targetForm == this.formKey)
    ) {
      return true;
    } else {
      let access = this.specialAccesses.find((s) => s.key == key);
      if (!access) {
        return true;
      } else {
        return access.value;
      }
    }
  }
  //...................................................................................................
  async getSpecialConstraints(recordId: number, value: string, value2: string, value3: string) {
    let resp = await this._formsService.request({
      action: this._formsService.actions.getSpecialConstraints,
      method: ApiMethods.post,
      body: {
        formKey: this.formKey,
        recordId: recordId,
        fieldValue: value,
        fieldValue2: value2,
        fieldValue3: value3,

      },
    });
    return resp.data;
  }
  async checkSpecialConstraints(mode: string, preparedData: any) {
    return new Promise<boolean>(async (resolve, reject) => {
      let subResults = [];
      if (
        !this.formMetadata.specialConstraints ||
        this.formMetadata.specialConstraints.length == 0 ||
        !this.formMetadata.specialConstraints.filter(
          (c) => c.constraintMode.indexOf(mode) > -1,
        )
      ) {
        resolve(true);
      }
      for (const s of this.formMetadata.specialConstraints.filter(
        (c) => c.constraintMode.indexOf(mode) > -1,
      )) {
        let recorId = preparedData[s.baseField];
        let value = preparedData[s.constraintFields];
        let value2 = preparedData[s.constraintFields2];
        let value3 = preparedData[s.constraintFields3];
        let a = await this.getSpecialConstraints(
          recorId,
          !value ? '' : value.toString(),
          !value2 ? '' : value2.toString(),
          !value3 ? '' : value3.toString(),

        );
        // subResults.push(typeof a === 'string' ? JSON.parse(a) : a);
        subResults = [...(typeof a === 'string' ? JSON.parse(a) : a)]
      }
      let checkResult = true;
      let message = '';
      if (subResults?.length > 0) {
        for (const result of subResults) {
          // if (result.succeed) {
          let data = result as any;

          if (data && data?.constraintMode.includes(mode)) {
            checkResult = data.value;
            if (!checkResult) {
              message += data.message;
            }
          } else {
            resolve(false);
          }
        }
        if (checkResult) {
          resolve(true);
        } else {
          this._messageBox.error(message, {});
          this.loadingForm.emit(0);
          this.loading = false;
          resolve(false);
        }
      }
      else {
        resolve(false);
      }
    });



    // let subject = new Subject();
    // let subjects: Observable<IResponseModel>[] = [];
    // if (
    //   !this.formMetadata.specialConstraints ||
    //   this.formMetadata.specialConstraints.length == 0 ||
    //   !this.formMetadata.specialConstraints.filter(
    //     (c) => c.constraintMode.indexOf(mode) > -1,
    //   )
    // ) {
    //   window.setTimeout(() => {
    //     subject.next(true);
    //   }, 100);

    //   return subject;
    // }
    // for (const s of this.formMetadata.specialConstraints.filter(
    //   (c) => c.constraintMode.indexOf(mode) > -1,
    // )) {
    //   let recorId = preparedData[s.baseField];
    //   let value = preparedData[s.constraintFields];
    //   let a = await this.getSpecialConstraints(
    //     recorId,
    //     !value ? '' : value.toString(),
    //   );
    //   subjects.push(typeof a === 'string' ? JSON.parse(a) : a);
    // }
    // forkJoin(subjects).subscribe((all) => {
    //   let checkResult = true;
    //   let message = '';
    //   if (all?.length > 0) {
    //     for (const result of all) {
    //       // if (result.succeed) {
    //       let data = result as any;

    //       if (data && data?.constraintMode.includes(mode)) {
    //         checkResult = data.value;
    //         if (!checkResult) {
    //           message += data.message;
    //         }
    //       } else {
    //         subject.next(false);
    //       }
    //     }
    //     subject.next(false);

    //     if (checkResult) {
    //       subject.next(true);
    //     } else {
    //       this._messageBox.error(message, {});
    //       this.loadingForm.emit(0);
    //       this.loading = false;
    //       subject.next(false);
    //     }
    //   } else {
    //     subject.next(true);
    //   }
    // });
    // return firstValueFrom(subject);
  }
  dateInputChange() {
    return false;
  }
  jalaliDiffInDays(date1: string, date2: string): number {
    const dt1 = new Date(this._toGregorianPipe.transform(date1));
    const dt2 = new Date(this._toGregorianPipe.transform(date2));

    // const dt1 = new Date(g1.gy, g1.gm - 1, g1.gd);
    // const dt2 = new Date(g2.gy, g2.gm - 1, g2.gd);

    const diffMs = dt1.getTime() - dt2.getTime();
    return Math.abs(diffMs / (1000 * 60 * 60 * 24));
  }
  matrixFormula() {
    this.prepareFormulaFields();
  }
  checkIsSubForm(formula) {
    if (formula) {
      let parameters = formula.match(/\@[a-zA-Z\d\_]+/g);
      //console.log(parameters)
      for (const param of parameters) {
        if (
          this.formMetadata.fields.filter(
            (s) => s.formControlName == param.replace('@', '') + '_Grid',
          )
        ) {
          let subformParameters =
            /(\w+)\(\s*@([\w\d_]+\.[\w\d_]+)\s*,\s*([\w\d_]+)\s*\)/.exec(
              formula,
            );
          if (subformParameters) {
            return true;
          } else {
            continue;
          }
        } else {
          continue;
        }
      }
      return false;
    } else {
      return false;
    }
  }
  async prepareFormulaFields(callForSubForm?) {
    let formulaFields = this.formMetadata.fields.filter(
      (f) => f.formula?.length > 0,
    );

    for (const field of formulaFields) {
      let parameters = field.formula.match(/\@[a-zA-Z\d\_]+/g);

      let hasAgg = /\b(sum|avg|min|max|count|variance)\b/gi.test(field.formula);
      let hasNumToLet = /numToLet/g.test(field.formula);

      let hasDateAdd = /\b(addDate)\b/gi.test(field.formula);

      const formula = field.formula;
      if (hasNumToLet) {
        field.formula = field.formula.replace(/numToLet/g, '');
      }
      for (const param of parameters) {
        let parameterControl = this.myForm.controls[param.replace('@', '')];
        if (parameterControl && !hasAgg) {
          parameterControl.valueChanges.subscribe((e) => {
            if (hasDateAdd) {
              this.calculateDateFormula(field);
            } else {
              this.calculateFormulaValue(field, parameters, hasNumToLet);
            }
          });
        } else if (
          this.matrices.find((m) => m == 'ct.' + param.replace('@', ''))
        ) {
          await this._async.wait(1000);
          let m = this.matrixComponents.find(
            (x) =>
              x.matrixName ==
              this.matrices.find((m) => m == 'ct.' + param.replace('@', '')),
          );
          let matrixParameters =
            /(\w+)\(\@([a-zA-Z\d\_]+)\s*\,\s*(\d+)\)/g.exec(field.formula);
          if (matrixParameters?.length >= 3) {
            this.calculateMatrixFormulaValue(
              field,
              m,
              matrixParameters[1],
              Number(matrixParameters[3]),
            );
          }
        } else if (
          this.formMetadata.fields.filter(
            (s) =>
              s.formControlName == param.replace('@', '') + '_Grid' &&
              callForSubForm,
          )
        ) {
          let subformParameters =
            /(\w+)\(\s*@([\w\d_]+\.[\w\d_]+)\s*,\s*([\w\d_]+)\s*\)/.exec(
              field.formula,
            );
          if (subformParameters) {
            const agg = subformParameters[1];
            const entityName = subformParameters[2];
            const fields = subformParameters[3];
            this.calculateSubFormValue(
              entityName,
              fields,
              agg,
              this.editId,
              field,
            );
          }
        }
      }
      if (hasNumToLet) {
        field.formula = formula;
      }
    }
  }

  async calculateSubFormValue(
    entityName,
    field,
    aggregation,
    parentId,
    formField,
  ) {
    if (parentId) {
      let resp = await this._formsService.request({
        action: this._formsService.actions.calculateFormulaSf,
        method: ApiMethods.post,
        body: {
          entityName: entityName,
          field: field,
          aggregation: aggregation,
          parentId: parentId,
        },
      });
      if (resp.succeed) {
        let format = this.formMetadata.fieldFormations.find(
          (f) => f.fieldConfigId == formField?.fieldId,
        );
        if (!format) {
          this.myForm.controls[formField.formControlName].setValue(resp.data);
        } else {
          switch (format.formatType) {
            case 'Gregorian':
              if (resp.data) {
                this.myForm.controls[formField.formControlName].setValue(
                  new Date(
                    resp.data?.replace(
                      /(\d+):(\d+)([AP]M)/,
                      (match, h, m, p) => {
                        return `${h}:${m}:00 ${p}`;
                      },
                    ),
                  )
                    .toISOString()
                    .replace(/T/, ' ')
                    .replace(/\..+/, '')
                    .replace(/-/g, '/'),
                );
              }
              break;
            case 'Money':
              this.myForm.controls[formField.formControlName].setValue(
                this._moneyPipe.transform(resp.data.toString()),
              );
              break;
            case 'Jalali':
              formField.formControlType == 'datetime'
                ? this.myForm.controls[formField.formControlName].setValue(
                  this._toJalaliPipe.transform(
                    resp.data
                      ? this.getSuitableDateFormat(
                        new Date(
                          resp.data?.replace(
                            /(\d+):(\d+)([AP]M)/,
                            (match, h, m, p) => {
                              return `${h}:${m}:00 ${p}`;
                            },
                          ),
                        ),
                      )
                        .replace(/T/, ' ')
                        .replace(/\..+/, '')
                        .replace(/-/g, '/')
                      : this.getSuitableDateFormat(new Date())
                        .replace(/T/, ' ')
                        .replace(/\..+/, '')
                        .replace(/-/g, '/'),
                    'hasTime',
                  ),
                )
                : this.myForm.controls[formField.formControlName].setValue(
                  this._toJalaliPipe.transform(
                    new Date(
                      resp.data?.replace(
                        /(\d+):(\d+)([AP]M)/,
                        (match, h, m, p) => {
                          return `${h}:${m}:00 ${p}`;
                        },
                      ),
                    ).toISOString(),
                  ),
                );
              break;

            default:
              this.myForm.controls[formField.formControlName].setValue(
                resp.data,
              );
              break;
          }
        }

        this.myForm.controls[formField.formControlName].markAsDirty();
        this.myForm.controls[formField.formControlName].markAsTouched();
      }
    }
  }
  calculateFormulaValue(
    field: IFieldsMetadata,
    parameters: string[],
    hasNumToLet?: boolean,
  ) {
    // Remove numToLet from formula
    let originalFormula = field.formula.replace(/numToLet/g, '');

    // Extract the date format suffix (D, M, or Y) if present
    let dateFormatSuffix = '';
    let formulaWithoutSuffix = originalFormula;
    if (
      originalFormula.endsWith(' D') ||
      originalFormula.endsWith(' M') ||
      originalFormula.endsWith(' Y')
    ) {
      dateFormatSuffix = originalFormula.slice(-1);
      formulaWithoutSuffix = originalFormula.slice(0, -2).trim();
    }

    // Collect parameter values and check for null/empty
    const paramValues: { [key: string]: string } = {};
    let hasDateParams = false;
    let dateParams: string[] = [];

    // Replace this section in your code:
    for (const param of parameters) {
      const fieldName = param.replace('@', '');
      let fieldValue = this.myForm.controls[fieldName]?.getRawValue();

      // Check if formula contains concat
      const isConcat = field.formula.toLowerCase().includes('concat');
      // Handle null or empty values
      if (
        !fieldValue ||
        fieldValue === '' ||
        fieldValue === null ||
        fieldValue === undefined
      ) {
        paramValues[param] = isConcat ? '' : '0';
        formulaWithoutSuffix = formulaWithoutSuffix.replaceAll(
          param,
          paramValues[param],
        );
        continue;
      }

      const fieldValueStr = fieldValue.toString();

      // For concat, always use string value
      if (isConcat) {
        paramValues[param] = fieldValueStr;
        formulaWithoutSuffix = formulaWithoutSuffix.replaceAll(
          param,
          fieldValueStr,
        );
      }
      // Check if it's a Jalali date
      else if (/^\d{4}[\/\-]\d{1,2}[\/\-]\d{1,2}$/.test(fieldValueStr)) {
        hasDateParams = true;
        dateParams.push(param);
        paramValues[param] = fieldValueStr;
      } else {
        // Handle non-date numeric values
        const numericValue = parseFloat(fieldValueStr.replaceAll(',', ''));
        paramValues[param] = isNaN(numericValue)
          ? '0'
          : numericValue.toString();
        formulaWithoutSuffix = formulaWithoutSuffix.replaceAll(
          param,
          paramValues[param],
        );
      }
    }

    // After the loop, evaluate
    let result: any;
    if (field.formula.toLowerCase().includes('concat')) {
      // Handle concat formula
      const concatMatch = formulaWithoutSuffix.match(/concat\((.*)\)/);
      if (concatMatch) {
        let expression = concatMatch[1];
        for (const [key, value] of Object.entries(paramValues)) {
          expression = expression.replace(new RegExp(key, 'g'), value);
        }
        result = expression.replace(/\s*\+\s*/g, ' ');
        this.setFormValue(field, result, hasNumToLet);
        return;
      } else {
        result = '';
        this.setFormValue(field, result, hasNumToLet);

        return;
      }
    } else {
      result = Function('"use strict";return (' + formulaWithoutSuffix + ')')();
    }
    // If we have date parameters in a subtraction operation, handle specially
    if (
      hasDateParams &&
      dateParams.length >= 2 &&
      formulaWithoutSuffix.includes('-')
    ) {
      this.handleDateCalculation(
        field,
        dateParams,
        formulaWithoutSuffix,
        dateFormatSuffix,
        paramValues,
        hasNumToLet,
      );
      return;
    }

    // Regular calculation for non-date operations
    try {
      let evaluatedValueMath = evaluate(formulaWithoutSuffix);
      let roundedValue = math.round(evaluatedValueMath, 5);

      this.setFormValue(field, roundedValue, hasNumToLet);
    } catch (error) {
      console.log('parse error --> ', error);
      this.myForm.controls[field.formControlName].setValue('0');
    }
  }

  // Handle date calculations accurately
  handleDateCalculation(
    field: IFieldsMetadata,
    dateParams: string[],
    formula: string,
    suffix: string,
    paramValues: { [key: string]: string },
    hasNumToLet?: boolean,
  ) {
    // Get the date values - if any is '0' (from null/empty), return 0
    const date1Str = paramValues[dateParams[0]];
    const date2Str = paramValues[dateParams[1]];

    if (date1Str === '0' || date2Str === '0') {
      this.myForm.controls[field.formControlName].setValue('0');
      return;
    }

    try {
      // Parse Jalali dates to extract year, month, day
      const parseJalaliDate = (dateStr: string) => {
        const parts = dateStr.split(/[\/\-]/);
        return {
          year: parseInt(parts[0]),
          month: parseInt(parts[1]),
          day: parseInt(parts[2]),
        };
      };

      const date1 = parseJalaliDate(date1Str);
      const date2 = parseJalaliDate(date2Str);

      // Default to days if no suffix specified
      const suffixToUse = suffix || 'D';
      let difference = 0;

      switch (suffixToUse) {
        case 'D': // Calculate days difference using timestamps
          try {
            const gregorianDate1 = this._toGregorianPipe.transform(date1Str);
            const gregorianDate2 = this._toGregorianPipe.transform(date2Str);
            const timestamp1 = new Date(gregorianDate1).getTime();
            const timestamp2 = new Date(gregorianDate2).getTime();
            const timeDiff = Math.abs(timestamp2 - timestamp1);
            difference = timeDiff / (1000 * 60 * 60 * 24);
          } catch (error) {
            console.error('Date conversion error:', error);
            difference = 0;
          }
          break;

        case 'M': // Calculate months difference accurately
          // Calculate total months difference
          let monthsDiff =
            (date2.year - date1.year) * 12 + (date2.month - date1.month);

          // Adjust for days - if end date day is less than start date day, subtract 1 month
          if (date2.day < date1.day) {
            monthsDiff--;
          }

          difference = Math.abs(monthsDiff);
          break;

        case 'Y': // Calculate years difference accurately
          let yearsDiff = Math.abs(date2.year - date1.year);

          // Adjust for months and days
          if (date2.year > date1.year) {
            if (
              date2.month < date1.month ||
              (date2.month === date1.month && date2.day < date1.day)
            ) {
              yearsDiff--;
            }
          } else if (date2.year < date1.year) {
            if (
              date2.month > date1.month ||
              (date2.month === date1.month && date2.day > date1.day)
            ) {
              yearsDiff--;
            }
          }

          difference = yearsDiff;
          break;
      }

      // For M and Y, we want integer values
      if (suffixToUse === 'M' || suffixToUse === 'Y') {
        difference = Math.round(difference);
      } else {
        // For days, round to 5 decimal places
        difference = math.round(difference, 5);
      }

      // Handle edge cases - ensure non-negative
      difference = Math.max(0, difference);

      this.setFormValue(field, difference, hasNumToLet);
    } catch (error) {
      console.log('date calculation error --> ', error);
      this.myForm.controls[field.formControlName].setValue('0');
    }
  }

  // Helper method to set form value
  setFormValue(field: IFieldsMetadata, value: number, hasNumToLet?: boolean) {
    let fieldFormations = this.getInputFormat(field);

    if (fieldFormations == 'Money') {
      this.myForm.controls[field.formControlName].setValue(
        this._moneyPipe.transform(value.toString()),
      );
    } else {
      if (hasNumToLet) {
        this.myForm.controls[field.formControlName].setValue(
          this._num2LetterPipe.transform(value.toString()),
        );
      } else {
        // Convert to integer if it's essentially a whole number
        if (Math.abs(value - Math.round(value)) < 0.00001) {
          value = Math.round(value);
        }
        this.myForm.controls[field.formControlName].setValue(value.toString());
      }
    }

    this.myForm.controls[field.formControlName].markAsDirty();
    this.myForm.controls[field.formControlName].markAsTouched();
  }
  calculateMatrixFormulaValue(
    field: IFieldsMetadata,
    matrixInstance: MatrixComponent,
    aggregation: string,
    hFactor: number,
  ) {
    let aggArray = matrixInstance.matrixData
      .filter((x) => x.hFactorId == hFactor)
      .map((x) => {
        let sanitizedValue =
          typeof x.Value === 'string' ? x.Value.replace(/,/g, '') : x.Value;
        let numericValue = Number(sanitizedValue);
        return isNaN(numericValue) ? 0 : numericValue;
      });
    let result = math[aggregation](aggArray);
    this.myForm.controls[field.formControlName].setValue(result.toString());
    this.myForm.controls[field.formControlName].markAsDirty();
    this.myForm.controls[field.formControlName].markAsTouched();
  }

  calculateDateFormula(field: IFieldsMetadata) {
    let formulaParts =
      /addDate\(\s*\@(\w+)\s*\,\s*(year|month|day)\s*\,\s*(\d+)\)/gi.exec(
        field.formula,
      );
    let fieldName = formulaParts[1];
    let datePart = formulaParts[2];
    let dateValue = Number(formulaParts[3]);

    let fieldValue;
    let isJalali =
      this.formMetadata.fieldFormations.find(
        (f) => f.fieldConfigId == field.fieldId,
      )?.formatType == 'Jalali';
    if (isJalali) {
      fieldValue = new Date(
        this._toGregorianPipe.transform(this.myForm.controls[fieldName].value),
      );
    } else {
      fieldValue = new Date(this.myForm.controls[fieldName].getRawValue());
    }

    switch (datePart) {
      case 'year':
        if (isJalali) {
          fieldValue.setFullYear(fieldValue.getFullYear() + dateValue);
          let jalaliValue = this._toJalaliPipe.transform(
            this.formatDate(fieldValue),
          );
          this.myForm.controls[field.formControlName].setValue(jalaliValue);
        } else {
          this.myForm.controls[field.formControlName].setValue(
            fieldValue.setFullYear(fieldValue.getFullYear() + dateValue),
          );
        }
        break;
      case 'month':
        if (isJalali) {
          fieldValue.setMonth(fieldValue.getMonth() + dateValue);
          let jalaliValue = this._toJalaliPipe.transform(
            this.formatDate(fieldValue),
          );
          this.myForm.controls[field.formControlName].setValue(jalaliValue);
        } else {
          this.myForm.controls[field.formControlName].setValue(
            fieldValue.setMonth(fieldValue.getMonth() + dateValue),
          );
        }
        break;
      case 'day':
        if (isJalali) {
          fieldValue.setDate(fieldValue.getDate() + dateValue);
          let jalaliValue = this._toJalaliPipe.transform(
            this.formatDate(fieldValue),
          );
          this.myForm.controls[field.formControlName].setValue(jalaliValue);
        } else {
          this.myForm.controls[field.formControlName].setValue(
            fieldValue.setDate(fieldValue.getDate() + dateValue),
          );
        }
        break;
      default:
        break;
    }
  }

  showModalMap(filed, type): void {
    this.mapMood = type;
    this.mapFormcontrol = filed;
    if (this.mapMood == 'gis') {
      this.inputLocation = null;
      if (this.myForm.controls[this.mapFormcontrol].value) {
        this.inputLocation = this.myForm.controls[this.mapFormcontrol].value;
      }
    } else {
      this.inputPolygan = null;
      if (this.myForm.controls[this.mapFormcontrol].value) {
        this.inputPolygan = this.myForm.controls[this.mapFormcontrol].value;
      }
    }

    this.showMap = true;
  }
  mapOk(): void {
    if (this.mapMood == 'gis') {
      this.myForm.controls[this.mapFormcontrol].setValue(
        `${this.location.lat + ',' + this.location.lng}`,
      );
      this.myForm.controls[this.mapFormcontrol].markAsDirty();
    } else {
      this.myForm.controls[this.mapFormcontrol].setValue(this.polygan);
      this.myForm.controls[this.mapFormcontrol].markAsDirty();
    }

    this.showMap = false;
  }
  mapCancel(): void {
    this.showMap = false;
  }
  async getFormTemplate() {
    this.loading = true;
    let resp = await this._udtService.request({
      action: this._udtService.actions.getPrintTemplates,
      method: ApiMethods.get,
      query: this._udtService.encodeQueryData({
        entityName: this.formKey,
        isDefault: true,
      }),
    });
    this.loadingForm.emit(0);
    this.loading = false;
    if (resp.succeed) {
      let modal = this.nzModalService.create({
        nzMask: true,
        nzClosable: true,
        nzCloseOnNavigation: true,
        nzMaskClosable: false,
        nzContent: FormPreviewComponent,
        nzData: {
          template: resp.data[0],
          recordId: this.editId,
          formKey: this.formKey,
        },
        nzTitle: resp.data[0].templateName,
        nzWrapClassName: 'data-entry-modal',
        nzFooter: '',
      });
      modal.afterClose.subscribe(() => { });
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

  formLinkClick(item: IFieldsMetadata) {
    if (this.editId > 0) {
      let modal = this.nzModalService.create({
        nzMask: true,
        nzClosable: true,
        nzCloseOnNavigation: true,
        nzMaskClosable: false,
        nzContent: RendererComponent,
        nzData: {
          child: {
            ChildEntity: item.dependentTo,
            COLUMN_NAME: item.dependentField,
          },
          parentId: this.editId ? this.editId : 0,
          flowItem: {
            formMode: 'Insert',
            Id: (this.editId ? this.editId : 0).toString(),
          },
        },
        nzTitle: item.labelTitle,
        nzWrapClassName: 'data-entry-modal',
        nzFooter: '   ',
      });
      modal.componentInstance.formKey = item.dependentTo;
      modal.componentInstance.constantFilters.push({
        key: `=${item.dependentField}`,
        value: (this.editId ? this.editId : 0).toString(),
      });
      modal.afterClose.subscribe(() => { });
    } else {
      this._messageBox.warning(this.g[this._language.lang].mustSaveRecordFirst);
    }
  }

  checkFiles() {
    for (const item of this.formMetadata.fields.filter(
      (f) => f.formControlType == 'file',
    )) {
      if (
        !this.files.find((f) => f.controlName == item.formControlName) &&
        !!this.formMetadata.validators.find(
          (f) => f.fieldConfigId == item.fieldId && f.isRequired == true,
        )
      ) {
        this.myForm.controls[item.formControlName].setErrors([
          { Required: true },
        ]);
      }
    }
  }
  //.......................................................mention...............................................
  getSuggesions(controlName) {
    if (!this.dependents[controlName]) {
      return [];
    }
    let displayName = this.formMetadata.fields.find(f => f.formControlName == controlName).dependentDisplay;
    this.suggestions[controlName] = this.dependents[controlName].filter(d => !!d[displayName]).map(d => d[displayName]);
    return this.suggestions[controlName];
  }
  suggestionChanged(value, item) {
    console.log('suggetion value --> ', value);
    this.myForm.controls[item.formControlName].markAsTouched();
  }

  ngOnDestroy(): void {
    console.log('destroy data entry');
    if (this.bridgeSubscription) {
      this.bridgeSubscription.unsubscribe();
    }
  }
}
