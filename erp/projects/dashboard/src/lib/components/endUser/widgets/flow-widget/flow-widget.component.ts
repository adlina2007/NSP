import { Component, EventEmitter, Input, OnInit, Output, SimpleChanges } from '@angular/core';
import { DomSanitizer } from '@angular/platform-browser';
import { ApiMethods, globalization, LanguageService, StorageService } from 'common-services';
import { WidgetHttpService } from "shareFormsArchive";
import { NzMessageService } from 'ng-zorro-antd/message';
import { NzModalService } from 'ng-zorro-antd/modal';
import { AddFlowComponent } from '../../../admin/components/addFlow/add-flow.component';

@Component({
    selector: 'flow-widget',
    templateUrl: 'flow-widget.component.html',
    standalone: false
})

export class FlowWidgetComponent implements OnInit {
    @Input() widgetItem: any;
    @Input() BGcolor: any;
    @Output() updateWidget = new EventEmitter<any>();
    @Output() deleteWidget = new EventEmitter<any>();
    @Output() tabTitle = new EventEmitter<string>();
    g = globalization;
    constructor(
        public _Sanetizer: DomSanitizer
        , private _widgets: WidgetHttpService
        , private _messageBox: NzMessageService
        , private _modal: NzModalService
        , private _Storage: StorageService
        , public _language: LanguageService
    ) { }
    ngOnChanges(changes: SimpleChanges): void {
    }
    ngOnInit() {
    }
    edit() {
        let modal = this._modal.create({
            nzMask: true,
            nzClosable: true,
            nzCloseOnNavigation: true,
            nzMaskClosable: false,
            nzContent: AddFlowComponent,
            nzData: { categoryFieldId: this.widgetItem.categoryId, data: this.widgetItem },
            nzTitle: this.g[this._language.lang].formCreation,
            nzWrapClassName: '',
            nzFooter: '   ',
            nzWidth: "70vw"
        });
        modal.afterClose.subscribe(e => {
            this.updateWidget.emit(true)
            if (e && e.refresh) { } else { }
        });
    }
    async delete() {
        let resp = await this._widgets
            .request({
                action: this._widgets.actions.deleteWidget,
                method: ApiMethods.get,
                query: this._widgets.encodeQueryData({
                    id: this.widgetItem.id,
                }),
            });
        if (resp.succeed) {
            this.deleteWidget.emit(this.widgetItem.id)

            if (resp.message.substring(0, 3) == 'msg')
                this._messageBox.success(this.g[this._language.lang][resp.message]);
            else
                this._messageBox.success(this.g[this._language.lang][resp.message || 'SuccessMessage']);
        }
        else {
            if (resp.message.substring(0, 3) == 'msg')
                this._messageBox.error(this.g[this._language.lang][resp.message]);
            else
                this._messageBox.error(this.g[this._language.lang][resp.message || 'ErrorMessage']);
        }
    }
    readLanguage() {
        //  
        if ((this._Storage.read('language') == null)) {
            this._Storage.save('fa', 'language');
            //change attr
            document.body.attributes['dir'].nodeValue = 'rtl';
        }
        else if ((this._Storage.read('language') == 'fa') || (this._Storage.read('language') == 'ar')) {
            //change attr
            document.body.attributes['dir'].nodeValue = 'rtl';
        }
        else {//change attr
            document.body.attributes['dir'].nodeValue = 'ltr';
        }
        return this._Storage.read('language');
    }
    ItemClick(route: string) {
        //send rout
        //console.log("route => ",route);
        this.tabTitle.emit(route);
        //this.tabTitle.emit("layout/profile/پروفایل");
    }
    ngAfterViewChecked() { this.setDiretion(this.readLanguage()); }
    setDiretion(lang: string) {
        //  
        let card = document.getElementsByTagName("nz-card");
        let dirRtl: boolean = true;
        if (!(lang == 'fa' || lang == 'ar')) {
            dirRtl = false;
        } else { dirRtl = true; }
        if (!dirRtl) {
            for (let i = 0; i < card.length; i++) {
                card[i].classList.remove("ant-card-rtl");
                card[i].classList.add("direction-ltr");
            }
        }
        else {
            for (let i = 0; i < card.length; i++) {
                card[i].classList.remove("direction-ltr");
                card[i].classList.add("ant-card-rtl");
            }
        }
    }
}