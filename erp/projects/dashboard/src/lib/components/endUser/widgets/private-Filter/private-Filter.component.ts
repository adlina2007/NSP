import { array } from "@amcharts/amcharts5";
import { Component, inject, OnInit, QueryList, ViewChildren } from "@angular/core";
import { NzMessageService } from "ng-zorro-antd/message";
import { NZ_MODAL_DATA, NzModalRef, NzModalService } from "ng-zorro-antd/modal";
import { FilterWidgetComponent } from "../filter-widget/filter-widget.component";
import { globalization, LanguageService } from 'common-services';

@Component({
    selector: 'private-Filter',
    templateUrl: 'private-Filter.component.html',
    standalone:false
})
export class PrivateFilterComponent implements OnInit {
    readonly _modalRef?: NzModalRef;
    readonly nzModalData?: { widgetFilter: any, filterValue: any,type:any };
    filter: Array<any> = [];
    privateFilterWidget: Array<any> = [];
    g = globalization;

    @ViewChildren(FilterWidgetComponent) filterWidgets!: QueryList<FilterWidgetComponent>;
    constructor(
        private _messageBox: NzMessageService,
        private _modal: NzModalService,
        public _language: LanguageService
    ) {
        try {
            this.nzModalData = inject(NZ_MODAL_DATA);
            this._modalRef = inject(NzModalRef);
        } catch (error) { }
    }
    ngOnInit() {
        if (this.nzModalData.filterValue) {
             
            this.privateFilterWidget = this.nzModalData.filterValue;
        }
        this.filter = this.nzModalData.widgetFilter
    }
    deleteWidget(e){
        this.filter=this.filter.filter(t=>t.id!=e);
 
    }
    applay() {
         
        this._modalRef.close({type:this.nzModalData.type});
    }
}