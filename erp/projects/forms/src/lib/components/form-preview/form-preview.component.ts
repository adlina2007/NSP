import { AfterViewInit, Component, inject, OnInit } from '@angular/core';
import { NZ_MODAL_DATA, NzModalRef } from 'ng-zorro-antd/modal';
import { UdtService } from '../../services/udt.service';
  import { FormsHttpService } from 'common-services';
import { ApiMethods, globalization, LanguageService } from 'common-services';
import { firstValueFrom, Subject } from 'rxjs';
import { IFormsMetadata, IPrintTemplate } from '../../models/data.models';
import { DomSanitizer, SafeHtml } from '@angular/platform-browser';
import { FormFlowService } from '../../services/flow.service';
import { NzMessageService } from 'ng-zorro-antd/message';

@Component({
    standalone: false,
    selector: 'form-preview',
    templateUrl: 'form-preview.component.html',
    styleUrl: 'form-preview.component.scss'
})

export class FormPreviewComponent implements OnInit, AfterViewInit {
    readonly _modalRef: any = null;
    readonly modalData: { flowItem?: any, template: any, recordId: any, formKey: any } = null;
    formMetadata: IFormsMetadata;
    htmlTemplate: SafeHtml;
    loading: boolean = false;
    g = globalization;
    flowComment: string = '';
    isFromDataEntry: boolean = true;
    constructor(private _udt: UdtService, private _formsService: FormsHttpService
        , private _sanitizer: DomSanitizer
        , private _messageBox: NzMessageService
        , private _formFlow: FormFlowService
        , public _language: LanguageService
    ) {
        try {
            this.modalData = inject(NZ_MODAL_DATA);
            this._modalRef = inject(NzModalRef);
        } catch (error) {
            // is not a modal!            
        }
    }

    async ngAfterViewInit() {
        this.loading = true;
        if (this.modalData.flowItem) {
            this.formMetadata = await this.getForm();
            let record = await this.getFromFlowRecord();
            this.loading = false;

            if (record.length > 0) {
                this.renderPrint(this.modalData.template, record[0]);
            }
        }
        else {
            this.renderPrint(this.modalData.template, this.modalData.recordId);
        }
    }

    ngOnInit() {
        if (this.modalData.flowItem) {
            this.isFromDataEntry = false;
        }
    }

    async getForm() {
        let subject = new Subject<any>();
        let resp = await this._formsService.request({
            action: this._formsService.actions.getFormMetaData,
            method: ApiMethods.get,
            query: this._formsService.encodeQueryData({
                TableName: this.modalData.flowItem.formName.split('.')[1]
                , Schema: this.modalData.flowItem.formName.split('.')[0]
            })
        });
        if (resp.succeed) {
            subject.next(resp.data);
        }
        else {
            subject.error(resp.message);
        }
        return firstValueFrom(subject);
    }

    async getFromFlowRecord() {
        let subject = new Subject<any>();

        let fromFlowFields = this.formMetadata.fields.filter(f => f.fromFlow);
        let filters = [];
        for (const f of fromFlowFields) {
            filters.push({ key: f.formControlName, value: this.modalData.flowItem[f.fromFlow] });
        }
        if (filters.length == 0) {
            subject.next(null);
        }
        else {
            let baseLink = this.formMetadata.fields.filter(f => f.baseLink && this.modalData.flowItem.formMode == 'Insert').map(f => f.baseLink);
            let resp = await this._udt.request({
                action: this._udt.actions.queryOnUdt,
                method: ApiMethods.post,
                body: {
                    entityName: (baseLink?.length > 0 ? baseLink[0] : this.modalData.flowItem.formName), pageSize: 1, pageIndex: 0, sorts: [], allCols: false
                    , filters: filters
                }
            });
            if (resp.succeed) {
                let data = JSON.parse(resp.data.list || '[]');
                // ;
                if (data.length > 0) {
                    subject.next(data);
                }
            }
            else {
                subject.next(resp.message);
            }
        }
        return firstValueFrom(subject);
    }

    async renderPrint(template: IPrintTemplate, item: any) {
        let container = document.createElement('div');
        container.innerHTML = template.templateBody;
        let containerParameters = container.innerHTML.match(/\@[a-zA-Z\d\_\.]+/g) || [];
        let resp = await this._udt.request({
            action: this._udt.actions.getSeperatedQuery,
            method: ApiMethods.post,
            body: {
                templateId: template.id,
                recordId: item.Id ? item.Id : item,
            }
        });
        this.loading = false;
        if (resp.succeed) {
            let data = JSON.parse(resp.data);
            if (data.length != 0) {
                for (const jsonItem of data) {
                    if ((this.modalData.formKey && jsonItem.entityName == this.modalData.formKey) || this.modalData.flowItem && jsonItem.entityName == this.modalData.flowItem.formName) {
                        let formData = JSON.parse(jsonItem.jsonText || '[]');
                        for (const param of containerParameters) {
                            if (formData[0][param.replace('@', '')]) {
                                container.innerHTML = container.innerHTML.replaceAll(param, formData[0][param.replace('@', '')]);
                            }
                        }
                    }
                    else {
                        let childData = JSON.parse(jsonItem.jsonText || '[]');
                        let table = container.querySelectorAll(`table[data-source="${jsonItem.entityName}"]`);
                        if (!table || table.length == 0) {
                            continue;
                        }
                        let tempRow = table[0].querySelectorAll('tr')[1];

                        let index = 1;
                        for (const childDataItem of childData) {
                            let tempRowHtml = tempRow.innerHTML;
                            //;
                            for (const param of containerParameters) {
                                if (childDataItem[param.replace(jsonItem.entityName + '.', '').replace('@', '')]) {
                                    tempRowHtml = tempRowHtml.replaceAll(`${param}`, childDataItem[param.replace(jsonItem.entityName + '.', '').replace('@', '')]);
                                }
                                else if (param == `@${jsonItem.entityName}.rowNumber`) {
                                    tempRowHtml = tempRowHtml.replaceAll(`@${jsonItem.entityName}.rowNumber`, index.toString());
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
                let remainingParameters = container.innerHTML.match(/\@[a-zA-Z\d\_\.]+/g);
                if (remainingParameters?.length > 0) {
                    for (const param of remainingParameters) {
                        container.innerHTML = container.innerHTML.replaceAll(param, '');
                    }
                }
                this.htmlTemplate = this._sanitizer.bypassSecurityTrustHtml(container.innerHTML);
            }
        }
    }

    async rejectFlow() {
        this.loading = true;
        let resp = await this._formFlow.resumeFlow(this.modalData.flowItem['referenceCode'], this._formFlow.decisions.reject, this.flowComment);
        if (!resp.succeed) {
            if (resp.message.substring(0, 3) == 'msg') {
                this._messageBox.error(this.g[this._language.lang][resp.message].join('    '));
            } else { this._messageBox.error(resp.message); }
            this._modalRef.destroy(null);
            return;
        }
        this.loading = false;
        this._modalRef.destroy(null);
    }

    async approveFlow() {
        this.loading = true;
        let resp = await this._formFlow.resumeFlow(this.modalData.flowItem['referenceCode'], this._formFlow.decisions.accept, this.flowComment);
        if (!resp.succeed) {
            if (resp.message.substring(0, 3) == 'msg') {
                this._messageBox.error(this.g[this._language.lang][resp.message].join('    '));
            } else { this._messageBox.error(resp.message); }
            this._modalRef.destroy(null);
            return;
        }
        this.loading = false;
        this._modalRef.destroy(null);

    }

    print() {
        this.loading = true;
        let printWindow = window.open('', 'PRINT', 'height=1600,width=1400;');
        //  
        printWindow.document.body.innerHTML = this.htmlTemplate['changingThisBreaksApplicationSecurity']
            .replaceAll('\n', '').replaceAll('<!--', '').replaceAll('-->', '');
        window.setTimeout(() => {
            this.loading = false;
            printWindow.print();
            printWindow.document.close();
            printWindow.close();
        }, 1000);
    }
}