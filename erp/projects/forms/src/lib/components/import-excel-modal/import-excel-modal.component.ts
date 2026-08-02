
import { Component, OnInit } from '@angular/core';
import { IDictionaryItem, globalization, ApiMethods } from 'common-services';
  import { FormsHttpService } from 'common-services';
import * as XLSX from 'xlsx';
import { firstValueFrom, Subject } from 'rxjs';
import { UdtService } from '../../services/udt.service';
import { NzMessageService } from 'ng-zorro-antd/message';

@Component({
    selector: 'import-excel-modal',
    templateUrl: 'import-excel-modal.component.html',
    standalone: false
})

export class ImportExcelModalComponent implements OnInit {
    columns: string[] = [];
    columnMaps: string[] = [];
    dataTypes: string[] = [];
    dataValues: string[] = [];
    formKey: string = '';
    formFields: IDictionaryItem<string, string>[] = [];
    formDependencies: any[] = [];
    numberRegex: RegExp = /^(-?[1-9][0-9]*|0)(\.[0-9]+)?$/;
    jDateRegex: RegExp = /14[0-9]{2}(\/|\-)[0-9]{1,2}(\/|\-)[0-9]{1,2}/;
    gDateRegex: RegExp = /20[0-9]{2}(\/|\-)[0-9]{1,2}(\/|\-)[0-9]{1,2}/;
    systemTypes: string[] = ["string", "number", "g-date", "j-date"];
    loading: boolean = false;
    g = globalization;
    constructor(private _forms: FormsHttpService, private _udt: UdtService, private _messageBox: NzMessageService) { }
    resetValues() {
        this.columns = [];
        this.dataTypes = [];
        this.dataValues = [];
    }

    async ngOnInit() {
        // this.loading = true;
        // let formMetaData = await this.getFormMetaData();
        // let dependencies = await this.getDependencies();
        // this.loading = false;

        // this.formFields = formMetaData.fields.map(f => { return { key: f.formControlName, value: f.labelTitle, data: f } });
        // this.columnMaps = this.formFields.map(f => '---');

        // this.formDependencies = JSON.parse(dependencies || '[]');
        // for (const item of this.formDependencies) {
        //     item['jsonObject'] = JSON.parse(item.jsonText);
        // }
    }

    // fileUploaded(e: any) {
    //     this.resetValues();
    //     if (e.target.files.length > 0) {
    //         let file = e.target.files[0];

    //         let reader = new FileReader();

    //         reader.onload = evt => {
    //             let binaryString = evt.target.result;

    //             let workbook = XLSX.read(binaryString, { type: 'binary' });
    //             let worksheetName = workbook.SheetNames[0];
    //             let worksheet = workbook.Sheets[worksheetName];

    //             //convert to json
    //             let excelData = XLSX.utils.sheet_to_json<any>(worksheet, { header: 1 });
    //             this.columns = excelData[0];
    //             let firstRow = excelData[2];

    //             for (let i = 2; i < excelData.length; i++) {
    //                 for (let j = 0; j < excelData[i].length; j++) {
    //                     const dataItem = excelData[i][j];
    //                     let detectedValue = this.detectDependencies(dataItem, this.columns[j]);
    //                     //  
    //                     excelData[i][j] = detectedValue;
    //                 }
    //             }
    //             //  
    //             for (let i = 0; i < this.columns.length; i++) {
    //                 //                      
    //                 if (this.numberRegex.test(firstRow[i]?.toString())) {
    //                     this.dataTypes.push('number');
    //                 }
    //                 else if (this.jDateRegex.test(firstRow[i]?.toString())) {
    //                     this.dataTypes.push('j-date');
    //                 }
    //                 else if (this.gDateRegex.test(firstRow[i]?.toString())) {
    //                     this.dataTypes.push('g-date');
    //                 }
    //                 else {
    //                     this.dataTypes.push('string');
    //                 }
    //             }

    //             for (let i = 2; i < excelData.length; i++) {
    //                 this.dataValues.push(excelData[i]);
    //             }

    //             this.initColumns();
    //         };

    //         reader.readAsArrayBuffer(file);
    //     }
    //     else {
    //         this.columns = [];
    //         this.dataTypes = [];
    //     }
    // }

    // initColumns() {
    //     for (let i = 0; i < this.columns.length; i++) {
    //         const c = this.columns[i];
    //         let field = this.formFields.find(f => f.value == c || f.key == c);
    //         if (field) {
    //             this.columnMaps[i] = field.key;
    //         }
    //         else {
    //             this.columnMaps[i] = '---';
    //         }
    //     }
    // }

    // detectDependencies(phrase, dependentName) {
    //     let dependency = this.formDependencies.find(d => d.formControlName == dependentName);
    //     if (dependency) {
    //         //  
    //         let propName = this.formFields.find(f => f.key == dependentName).data.dependentDisplay;
    //         let id = dependency.jsonObject.find(d => d[propName] == phrase)?.Id;
    //         if (id) {
    //             return id;
    //         }
    //         else {
    //             return phrase;
    //         }
    //     }
    //     else {
    //         return phrase;
    //     }
    // }

    // downloadTemplFile() {
    //     //  
    //     let workbook = XLSX.utils.book_new();
    //     let headers = {};
    //     for (const item of this.formFields) {
    //         headers[item.key] = item.value;
    //     }
    //     let mainSheet = XLSX.utils.json_to_sheet([headers]);
    //     XLSX.utils.book_append_sheet(workbook, mainSheet, "Main Sheet");

    //     for (const item of this.formDependencies) {
    //         let jsonData = JSON.parse(item.jsonText);
    //         let dependentSheet = XLSX.utils.json_to_sheet(jsonData);
    //         XLSX.utils.book_append_sheet(workbook, dependentSheet, item.formControlName);
    //     }

    //     XLSX.writeFile(workbook, `${this.formKey}_import.xlsx`);
    // }

    // send() {
    //     let jsonResult = [];
    //     let resultTypes = [];

    //     for (let k = 0; k < this.dataValues.length; k++) {
    //         const data = this.dataValues[k];
    //         let jsonValue = {};
    //         for (let i = 0; i < this.columnMaps.length; i++) {
    //             const map = this.columnMaps[i];
    //             if (map != '---') {
    //                 jsonValue[map] = data[i];
    //                 if (k == 0) {
    //                     resultTypes.push({
    //                         column: map,
    //                         dataType: this.dataTypes[i]
    //                     });
    //                 }
    //                 //resultTypes
    //             }
    //         }
    //         //  
    //         jsonValue['Id'] = '{{id}}';
    //         if (jsonValue) {
    //             let isValidObject = false;
    //             for (const key in jsonValue) {
    //                 if (jsonValue[key]) {
    //                     isValidObject = true;
    //                     break;
    //                 }
    //             }
    //             if (isValidObject) {
    //                 jsonResult.push(jsonValue);
    //             }
    //         }
    //     }
    //     //    
    //     // console.log('data types --> ', resultTypes);
    //     // console.log('json result --> ', jsonResult);
    //     this.loading = true;
    //     this._udt.request({
    //         action: this._udt.actions.importUdt,
    //         method: ApiMethods.post,
    //         body: {
    //             entityName: this.formKey,
    //             json: JSON.stringify(jsonResult)
    //         }
    //     }).subscribe({
    //         next: resp => {
    //             this.loading = false;
    //             if (resp.succeed) {
    //                 if (resp.message.substring(0,3)=='msg'){
    //                     this._messageBox.success(this.g[this._language.lang][resp.message]);
    //                 }
    //                 else{
    //                     this._messageBox.success(resp.message);
    //                 }
    //             }
    //             else {
    //                 if (resp.message.substring(0,3)=='msg'){
    //                     this._messageBox.error(this.g[this._language.lang][resp.message]);
    //                 }
    //                 else{
    //                 this._messageBox.error(resp.message);
    //                 }
    //             }
    //         },
    //         error: err => {
    //             this.loading = false;
    //             if (err.message.substring(0,3)=='msg'){
    //                 this._messageBox.error(this.g[this._language.lang].err.message));
    //             }
    //             else{
    //             this._messageBox.error(err.message);
    //             }
    //         }
    //     });

    //     // this._base.baseUrl = 'http://localhost:8127/api';
    //     // this._base.name = 'Chat';
    //     // this._base.request({
    //     //     action: 'GetChats',
    //     //     method: ApiMethods.get,
    //     //     query: this._base.encodeQueryData({ userId: '3fa85f64-5717-4562-b3fc-2c963f66afa6' })
    //     // }).subscribe({
    //     //     next: resp => {
    //     //         //  
    //     //     },
    //     //     error: err => { }
    //     // });
    // }

    // //............................................................
    // async getFormMetaData() {
    //     let subject = new Subject<any>();
    //     this._forms.request({
    //         action: this._forms.actions.getFormMetaData,
    //         method: ApiMethods.get,
    //         query: this._forms.encodeQueryData({
    //             schema: this.formKey.split('.')[0],
    //             tableName: this.formKey.split('.')[1]
    //         })
    //     }).subscribe({
    //         next: (resp) => {
    //             if (resp.succeed) {
    //                 subject.next(resp.data);
    //             }
    //             else {
    //                 subject.error(resp.data);
    //             }
    //         },
    //         error: err => {
    //             subject.error(err);
    //         }
    //     });

    //     return firstValueFrom(subject);
    // }
    // async getDependencies() {
    //     let subject = new Subject<any>();

    //     this._forms.request({
    //         action: this._forms.actions.getDependentsBatch,
    //         method: ApiMethods.post,
    //         body: {
    //             schema: this.formKey.split('.')[0],
    //             tableName: this.formKey.split('.')[1]
    //         }
    //     }).subscribe({
    //         next: resp => {
    //             if (resp.succeed) {
    //                 subject.next(resp.data);
    //             }
    //             else {
    //                 subject.error(resp.data);
    //             }
    //         },
    //         error: err => {
    //             subject.error(err);
    //         }
    //     });

    //     return firstValueFrom(subject);
    // }
}