import { Component, ElementRef, EventEmitter, OnInit, Output, Renderer2 } from '@angular/core';
import { FlowsService } from '../../services/flows.http.service';
import { ApiMethods, globalization, LanguageService } from 'common-services';
import { IOutboxModel, OutboxHeaders } from '../../models/outbox.model';
import { NzModalService } from 'ng-zorro-antd/modal';
import { DataEntryComponent } from '../data-entry/data-entry.component';
import { FlowDesignerComponent } from '../designer/flow-designer.component';
import { FormControl, FormGroup } from '@angular/forms';
import { Router } from '@angular/router';
import { iconKeys } from "common-modules";
interface User {
    name: string;
    email: string;
    registerDate: Date;
}
@Component({
    standalone: false,
    selector: 'outbox',
    templateUrl: 'outbox.component.html',
    styleUrl: 'outbox.component.scss',
})
export class OutboxComponent implements OnInit {
    listOfData: User[] = [
        { name: 'علی', email: 'ali@example.com', registerDate: new Date('2024-01-15') },
        { name: 'ناهید', email: 'nahid@example.com', registerDate: new Date('2024-02-20') },
    ];
    private startX = 0;
    private startWidth = 0;
    private currentCol: string | null = null;
    private mouseMoveListener?: () => void;
    private mouseUpListener?: () => void;
    //************************ */
    outboxInfo: IOutboxModel[] = [];
    tableTitles = OutboxHeaders;
    @Output() countOutbox = new EventEmitter<number>();
    g = globalization;
    phrase: FormControl = new FormControl('', []);
    myForm: FormGroup = new FormGroup({
        phrase: this.phrase
    });
    iconKeys = iconKeys;
    constructor(
        private _flows: FlowsService,
        private router: Router
        , private _modal: NzModalService
        , public _language: LanguageService
        //*********** */
        , private renderer: Renderer2, private elRef: ElementRef
    ) { }
    ngOnInit() {
        this.getOutbox();
    }
    //********* resize ************ */
    initResize(event: MouseEvent, column: string) {
        //setTimeout(() => {
            event.preventDefault();
            this.currentCol = column;
            const th = (event.target as HTMLElement).closest('th');
            if (th) {
                this.startWidth = th.getBoundingClientRect().width;
                console.log('startWidth =' + this.startWidth);
                this.startX = event.clientX;
                this.mouseMoveListener = this.renderer.listen('document', 'mousemove', (e) => this.onMouseMove(e));
                this.mouseUpListener = this.renderer.listen('document', 'mouseup', () => this.stopResize());
            }
       // }, 300);
    }

    onMouseMove(event: MouseEvent) {
    if (!this.currentCol) return;    
    const dx = event.clientX - this.startX;
    console.log('dx =' + dx);
    const index = this.getColumnIndex(this.currentCol);
    console.log('index =' + index);
    if (index < 0) return;
    const newWidth = Math.max(60, this.startWidth + dx);
    const thList = this.elRef.nativeElement.querySelectorAll('th.resizable');
    const th = thList[index] as HTMLElement;
    console.log('th =' + th);
    if (th) {
      th.style.width = `${newWidth}px`;
      console.log('newWidth =' + newWidth);
    }
    }

    stopResize() {
        this.currentCol = null;
        if (this.mouseMoveListener) { this.mouseMoveListener(); }
        if (this.mouseUpListener) { this.mouseUpListener(); }
    }
    private getColumnIndex(column: string): number {
        let r = -1
        this.tableTitles.forEach(element => {
            if (column === element.name) {
                r = element.i;
            }
        });
        return r;
    }
    //     private getColumnIndex(column: string): number {
    //     let r = -1
    //     if (column === 'name') return 0
    //     if (column === 'email') return 1
    //     if (column === 'registerDate') return 2

    //     return r;
    // }
    //********************* */
    async getOutbox() {
        let resp = await this._flows.request({
            action: this._flows.actions.Outbox,
            method: ApiMethods.get,

            query: this._flows.encodeQueryData({ phrase: this.phrase.value })
        });
        if (resp.succeed) {
             
            this.outboxInfo = resp.data;
            this.countOutbox.emit(resp.data.length);
        }
    }
    goToArchiveDoc() {
        this.router.navigate(['/panel/cartable/archive']);
    }
    async GoToArchive(data: IOutboxModel) {
        let resp = await this._flows.request({
            action: this._flows.actions.InboxSetIsArchive,
            method: ApiMethods.get,
            query: this._flows.encodeQueryData({ Id: data.id })
        });
        if (resp.succeed) {
            //refresh
            this.getOutbox();
        }
    }
    resetFilter() {
        this.phrase.setValue('');
    }
    open(data: IOutboxModel) {
        let modal = this._modal.create({
            nzMask: true,
            nzClosable: true,
            nzCloseOnNavigation: true,
            nzMaskClosable: false,
            nzContent: DataEntryComponent,
            nzData: {
                child: null,
                parentId: null,
                flowItem: data,
                outbox: true
            },
            nzTitle: data.title,
            nzWrapClassName: 'data-entry-modal',
            nzFooter: '   '
        });
        modal.afterClose.subscribe(() => {
            this.getOutbox();
        });
    }
    openFlowHistory(data: IOutboxModel) {
        let modal = this._modal.create({
            nzMask: true,
            nzClosable: true,
            nzCloseOnNavigation: true,
            nzMaskClosable: false,
            nzContent: FlowDesignerComponent,
            nzData: {
                processId: data.processId,
                referenceCode: data.referenceCode,
                isOpenWorkflow: true,
                isCamundaTask:data.isCamundaTask
            },
            nzTitle: '',
            nzWrapClassName: 'flow-history-modal',
            nzFooter: '   '
        });
    }
}