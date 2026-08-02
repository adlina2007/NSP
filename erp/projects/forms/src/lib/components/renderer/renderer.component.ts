import { Component, Input, OnInit, ViewChild } from '@angular/core';
import { FormGroup } from '@angular/forms';
import { IFormsMetadata } from '../../models/data.models';
import {
  globalization,
  BridgeService,
  LanguageService,
  ApiMethods,
} from 'common-services';
import { FormsHttpService } from 'common-services';
import { DataEntryComponent } from '../data-entry/data-entry.component';

@Component({
  selector: 'app-renderer',
  templateUrl: './renderer.component.html',
  styleUrl: './renderer.component.scss',
  standalone: false,
})
export class RendererComponent implements OnInit {
  @Input() formKey: string;
  loading: boolean = false;
  editId: number;
  //@Input() editIdToolbox: number;
  myForm: FormGroup = new FormGroup({});
  queryResult: any[];
  refresh: number = 0;
  formMode: string = '';
  formMetadataInput: any;
  dataEntryFlag: boolean = false;
  constantFilters: any[] = [];
  dependentBatchGrid: any;
  needToSynch: boolean = false;
  g = globalization;
  tabs: Array<any> = [];
  activeTabIndex: number = 0;
  @ViewChild('dataEntry') dataEntry!: DataEntryComponent;
  formName: string;
  appSettings = JSON.parse(window.localStorage.getItem('settings'));
  hasCleanForm: boolean;
  hasCopyRecord: boolean;
  IsSys: boolean =true;
  ngOnInit() {
    console.log('formkey => ' + this.formKey);

    if (this.formKey) {
      this.getFormMetadata();
      this.refresh++;
    }
    this.hasCleanForm = this.appSettings.hasCleanForm;
    this.hasCopyRecord = this.appSettings.hasCopyRecord;
  }
  constructor(
    private _bridge: BridgeService,
    public _language: LanguageService,
    private _formsService: FormsHttpService
  ) {
    this.tabs.push(
      { name: this.g[this._language.lang].showInformation, index: 1 },
      { name: this.g[this._language.lang].inputInformation, index: 2 }
    );
  }
  onEditForm1Recieved() {
    this.dataEntry.edit();
  }
  onSaveFormRecieved() {
    this.dataEntry.save();
  }
  onSaveNewFormRecieved() { 
    this.dataEntry.save();
  }
  ongetFormTemplateRecieved() {
    this.dataEntry.getFormTemplate();
  }
  changeLoading(e: any) {

    this.loading = e;
  }
  onEditIdToolboxRecieved(editIdToolbox: number) {
    console.log('editId in renderer = >', editIdToolbox);
    this.editId = editIdToolbox;
  }
  onResetForm1Recieved() {
    this.dataEntry.resetForm();
  }
  async getFormMetadata() {
    if (
      this.formKey != null &&
      this.formKey != '' &&
      this.formKey != undefined
    ) {

      let resp = await this._formsService.request({
        action: this._formsService.actions.getFormMetaData,
        method: ApiMethods.get,
        query: this._formsService.encodeQueryData({
          FormKey: this.formKey,
        }),
      });
      if (resp.succeed) {
        this.formMetadataInput = resp.data;
         
        this.formMode = resp.data.formMode; 
        this.IsSys = resp.data.isSys;
      }
    }
  }
  dependentBatch(e: any) {
     
    this.dependentBatchGrid = e;
  }
  toggle(change: boolean) {
    this.dataEntryFlag = change;
  }
  setForm(data: any) {
    this._bridge.eventCall.next({
      key: 'setForm',
      data: data,
      formKey:this.formKey
    });
    this.toggle(true);
    this.changeTab(1);
  }
  changeTab(index: number): void {
    this.activeTabIndex = 0;
    setTimeout(() => {
      this.activeTabIndex = index;
    }, 100);
  }
  getForm(data: any) {
    this._bridge.eventCall.next({
      key: 'getForm',
      data: data,
    });
  }
  onFormLoad(e: IFormsMetadata) {
    this.formName = e.entityName;
  }
  synchByServer() {
    this._bridge.eventCall.next({
      key: 'sync',
    });
  }
}
