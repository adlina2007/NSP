import { Component } from '@angular/core';
import { ApiMethods, globalization, LanguageService, TaskRegisterService } from 'common-services';
import { NzMessageService } from 'ng-zorro-antd/message';
import { AddTaskComponent } from '../add-task/add-task.component';
import { NzModalService } from 'ng-zorro-antd/modal';
import { FormControl, FormGroup } from '@angular/forms';
import { TaskListTitles, IListTaskListModel } from '../../models/system-admin-task-management.model';
import { ManageAttachmentsComponent } from '../../../components/manage-attachments/manage-attachments.component';
import { toJalaliPipe } from 'common-modules';

import { Renderer2, ElementRef } from '@angular/core';

interface User {
  name: string;
  email: string;
  registerDate: Date;
}
@Component({
  selector: 'app-list-task',
  templateUrl: './list-task.component.html',
  styleUrl: './list-task.component.scss',
  standalone: false
})
export class ListTaskComponent {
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


  loading: boolean = true;
  tableTitles = TaskListTitles;
  pageIndex: number = 1;
  pageSize: number = 10;
  //displayedColumns: string[] = ['TaskId', 'UserId', 'StartDate', 'Enddate', 'Title', 'LastStatus', 'Description', 'FormName'];

  phrase: FormControl = new FormControl('', []);
  myForm: FormGroup = new FormGroup({
    phrase: this.phrase
  });
  modal: import('ng-zorro-antd/modal').NzModalRef<AddTaskComponent, any>;
  g = globalization;
  dataSource: IListTaskListModel[] = [];
  constructor(private taskService: TaskRegisterService
    , private nzMessageService: NzMessageService
    , private nzModalService: NzModalService
    , public _language: LanguageService
    , private _modal: NzModalService
    , private _toJalaliPipe: toJalaliPipe
    //*********** */
    , private renderer: Renderer2, private elRef: ElementRef
  ) { }

  ngOnInit() {
    this.getTasks();
  }
  initResize(event: MouseEvent, column: string) {
    setTimeout(() => {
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
    }, 300);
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
      let tbl = document.getElementById('tblResizable');
      //tbl.colgroup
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
  //********************* */

  async getTasks() {
    this.dataSource = [];
    let resp = await this.taskService.request({
      action: this.taskService.actions.GetAllListTask,
      method: ApiMethods.get,
      query: this.taskService.encodeQueryData({ phrase: this.phrase.value }),
    });
    if (resp.succeed) {

      for (let i = 0; i < resp.data.length; i++) {
        if (!(!resp.data[i].toDate)) {
          resp.data[i].toDate = this._toJalaliPipe.transform(resp.data[i].toDate.replaceAll('-', '/'))
        }
      }

      this.dataSource = resp.data;
    } else if (resp.message.substring(0, 3) == '') {
      this.nzMessageService.error(this.g[this._language.lang].ErrorMessage);
    }
    else {
      this.nzMessageService.error(this.g[this._language.lang][resp.message]);
    }
  }

  onManageAttachments(item: any) {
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
    modal.componentInstance.formKey = 'dbo.Tasks';
    modal.componentInstance.parentId = 0;
    modal.afterClose.subscribe(() => {
      this.ngOnInit();
    });
  }
  showModal(type: 'add' | 'edit', id: string) {
    let dataTask: IListTaskListModel = this.dataSource.find(u => u.id == id);
    this.modal = this.nzModalService.create({
      nzMask: true,
      nzClosable: true,
      nzCloseOnNavigation: true,
      nzMaskClosable: false,
      nzContent: AddTaskComponent,
      nzData: dataTask,
      nzTitle: this.g[this._language.lang].edit + ' ' + dataTask?.title,
      nzWrapClassName: 'task_crud_modal_page',
    });

    this.modal.afterClose.subscribe((data) => {
      if (!data) {
        this.getTasks();
        return;
      }
      else {
        this.getTasks();
      }
    });
  }
  resetFilter() {
    this.phrase.setValue('');
  }
  async delete(taskId: any) {
    let resp = await this.taskService.request({
      action: this.taskService.actions.DeleteTask,
      method: ApiMethods.delete,
      query: this.taskService.encodeQueryData({ Id: taskId })
    });
    if (resp.succeed) {
      //refresh
      this.getTasks();
    } else if (resp.message.substring(0, 3) == '') {
      this.nzMessageService.error(this.g[this._language.lang].ErrorMessage);
    }
    else {
      this.nzMessageService.error(this.g[this._language.lang][resp.message]);
    }
  }
  pageChange(page: number) {
    this.pageIndex = page - 1;
    this.getTasks();

  }

  onPageSizeChange(pageSize: number): void {
    this.loading = true;
    this.pageSize = pageSize;
    this.getTasks();
  }
}
