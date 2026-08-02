import { Component, inject, OnInit } from "@angular/core";
import { NZ_MODAL_DATA, NzModalRef, NzModalService } from "ng-zorro-antd/modal";
import { ChartPickerComponent } from "../chartPicker/chartPicker.component";
import { AddFormComponent } from "../addForm/addForm.componet";
import { AddGridComponent } from "../addGrid/addGrid.component";
import { AddFilterComponent } from "../addFilter/addFilter.component";
import { AddNumberComponent } from "../addNumber/addNumber.component";
import { LanguageService, globalization } from "common-services";
import { AddReportComponent } from "../addReport/add-report.component";
import { AddFlowComponent } from "../addFlow/add-flow.component";
import { AddImageComponent } from "../addImage/addImage.component";

@Component({
    selector: 'AddWidget',
    templateUrl: 'addWidget.componet.html',
    styleUrl: 'addWidget.componet.scss',
    standalone: false
})

export class AddWidgetComponent implements OnInit {
    readonly _modalRef?: NzModalRef;
    readonly nzModalData?: { categoryFieldId: any, widgets: any };
    isVisibleChart = false;
    isVisibleForm = false;
    isVisibleNumber = false;
    g = globalization;
    isVisibleGrid = false;
    isVisibleFilter = false;
    widgetFilter: any;
    settings: any;
    constructor(private _modal: NzModalService, public _language: LanguageService) {
        try {
            this.nzModalData = inject(NZ_MODAL_DATA);
            this._modalRef = inject(NzModalRef);
        } catch (error) {
            //  
            // is not a modal!            
        }

        this.settings = JSON.parse(window.localStorage.getItem('settings'));
    }
    ngOnInit(): void {
        this.widgetFilter = this.nzModalData.widgets;
    }
    showChartModal(): void {
        //this._modalRef.close({refresh:true});
        this.isVisibleChart = true;
        let modal = this._modal.create({
            nzMask: true,
            nzClosable: true,
            nzCloseOnNavigation: true,
            nzMaskClosable: false,
            nzContent: ChartPickerComponent,
            nzData: { categoryFieldId: this.nzModalData.categoryFieldId, widgetFilter: this.widgetFilter },
            nzTitle: this.g[this._language.lang].selectChart,
            nzWrapClassName: '',
            nzFooter: '   ',
            nzWidth: "70vw"
        });
        modal.afterClose.subscribe(e => { if (e && e.refresh) { } else { } });
    }
    showFormModal(): void {
        //this._modalRef.close({refresh:true});
        this.isVisibleForm = true;
        let modal = this._modal.create({
            nzMask: true,
            nzClosable: true,
            nzCloseOnNavigation: true,
            nzMaskClosable: false,
            nzContent: AddFormComponent,
            nzData: { categoryFieldId: this.nzModalData.categoryFieldId },
            nzTitle: this.g[this._language.lang].formCreation,
            nzWrapClassName: '',
            nzFooter: '   ',
            nzWidth: "70vw"
        });
        modal.afterClose.subscribe(e => { if (e && e.refresh) { } else { } });
    }
      showImageModal(): void {
        //this._modalRef.close({refresh:true});
        this.isVisibleForm = true;
        let modal = this._modal.create({
            nzMask: true,
            nzClosable: true,
            nzCloseOnNavigation: true,
            nzMaskClosable: false,
            nzContent: AddImageComponent,
            nzData: { categoryFieldId: this.nzModalData.categoryFieldId },
            nzTitle: this.g[this._language.lang].sliderCreation,
            nzWrapClassName: '',
            nzFooter: '   ',
            nzWidth: "70vw"
        });
        modal.afterClose.subscribe(e => { if (e && e.refresh) { } else { } });
    }
    showFilterModal() {
        this.isVisibleFilter = true;
        let modal = this._modal.create({
            nzMask: true,
            nzClosable: true,
            nzCloseOnNavigation: true,
            nzMaskClosable: false,
            nzContent: AddFilterComponent,
            nzData: { categoryFieldId: this.nzModalData.categoryFieldId },
            nzTitle: this.g[this._language.lang].createFilter,
            nzWrapClassName: '',
            nzFooter: '   ',
            nzWidth: "70vw"
        });
        modal.afterClose.subscribe(e => { if (e && e.refresh) { } else { } });
    }
    showGridModal(isMap?): void {
        this.isVisibleGrid = true;
        let modal = this._modal.create({
            nzMask: true,
            nzClosable: true,
            nzCloseOnNavigation: true,
            nzMaskClosable: false,
            nzContent: AddGridComponent,
            nzData: { categoryFieldId: this.nzModalData.categoryFieldId, widgetFilter: this.widgetFilter, isMap: isMap },
            nzTitle: isMap ? this.g[this._language.lang].createMap : this.g[this._language.lang].createGride,
            nzWrapClassName: '',
            nzFooter: '   ',
            nzWidth: "70vw"
        });
        modal.afterClose.subscribe(e => { if (e && e.refresh) { } else { } });
    }
    showNumberModal(): void {
        this.isVisibleNumber = true;
        let modal = this._modal.create({
            nzMask: true,
            nzClosable: true,
            nzCloseOnNavigation: true,
            nzMaskClosable: false,
            nzContent: AddNumberComponent,
            nzData: { categoryFieldId: this.nzModalData.categoryFieldId, widgetFilter: this.widgetFilter },
            nzTitle: this.g[this._language.lang].formNumber,
            nzWrapClassName: '',
            nzFooter: '   ',
            nzWidth: "70vw"
        });
        modal.afterClose.subscribe(e => { if (e && e.refresh) { } else { } });
    }
    showReportModal(): void {
        let modal = this._modal.create({
            nzMask: true,
            nzClosable: true,
            nzCloseOnNavigation: true,
            nzMaskClosable: false,
            nzContent: AddReportComponent,
            nzData: { categoryFieldId: this.nzModalData.categoryFieldId, widgetFilter: this.widgetFilter },
            nzTitle: this.g[this._language.lang].printableReport,
            nzWrapClassName: '',
            nzFooter: '   ',
            nzWidth: "90vw"
        });
        modal.afterClose.subscribe(e => { if (e && e.refresh) { } else { } });
    }

    showWorkflowModal() {
        let modal = this._modal.create({
            nzMask: true,
            nzClosable: true,
            nzCloseOnNavigation: true,
            nzMaskClosable: false,
            nzContent: AddFlowComponent,
            nzData: { categoryFieldId: this.nzModalData.categoryFieldId },
            nzTitle: this.g[this._language.lang].formCreation,
            nzWrapClassName: '',
            nzFooter: '   ',
            nzWidth: "70vw"
        });
        modal.afterClose.subscribe(e => { if (e && e.refresh) { } else { } });
    }
}