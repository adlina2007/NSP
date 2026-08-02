import { Component, OnInit } from '@angular/core';
import { WbsService } from '../../services/wbs.service';
import { ApiMethods, IRequestModel, IResponseModel, IWbs, LanguageService, globalization } from 'common-services';
import { of } from 'rxjs';
import { switchMap, tap } from 'rxjs/operators';
import { NzModalService } from 'ng-zorro-antd/modal';
import { NzMessageService } from 'ng-zorro-antd/message';
import { WbsUpdateComponent } from '../modals/wbs-update/wbs-update.component';
import { WbsCreateComponent } from '../modals/wbs-create/wbs-create.component';
import { RendererComponent } from '../renderer/renderer.component';
import { ActivatedRoute } from '@angular/router';

export interface ITreeNodeInterface {
  key: string;
  title: string;
  createDate: string;
  categoryId?: number;
  planedStartDate: string;
  planedEndDate: string;
  actualStartDate: string;
  actualEndDate: string;
  startDelay?: number;
  endDelay?: number;
  planedAdvancement?: number;
  actualAdvancement?: number;
  levelLink?: string;
  hasChild: boolean;
  level?: number;
  expand?: boolean;
  icon?: string;
  id: number;
  nodeValue: number;
  weight: number;
  children?: ITreeNodeInterface[];
  parent?: ITreeNodeInterface;
}

@Component({
  selector: 'wbs',
  templateUrl: './wbs.component.html',
  standalone: false
})
export class WbsComponent implements OnInit {
  nodes: ITreeNodeInterface[] = [];
  flatData: IWbs[] = [];
  loading = false;
  g = globalization;
  categoryId?: number;

  constructor(
    private _wbsService: WbsService,
    private _modal: NzModalService,
    private _messageBox: NzMessageService,
    private _route: ActivatedRoute
    , public _language: LanguageService
  ) { }

  async collapse(
    array: ITreeNodeInterface[],
    data: ITreeNodeInterface,
    $event: boolean
  ): Promise<void> {
    this.flatData.find((node) => node.id.toString() == data.key).expand =
      $event;
    if ($event && (!data.children || data.children.length === 0)) {
      await this.refreshTree(data.key);
    } else if (!$event && data.children) {
      data.children.forEach((child) => {
        child.expand = false;
        this.collapse(array, child, false);
      });
    }
  }

  provideTreeData(
    flatData: IWbs[],
    parent?: IWbs,
    level: number = 1
  ): ITreeNodeInterface[] {
    let nodeData = flatData.filter((d) => d.selfId == parent?.id);
    let result: ITreeNodeInterface[] = [];
    for (const data of nodeData) {
      let node = {
        key: data.id.toString(),
        title: data.title,
        level: level,
        createDate: data.createDate,
        planedStartDate: data.planedStartDate,
        planedEndDate: data.planedEndDate,
        actualStartDate: data.actualStartDate,
        actualEndDate: data.actualEndDate,
        planedAdvancement: data.planedAdvancement,
        actualAdvancement: data.actualAdvancement,
        startDelay: data.startDelay,
        endDelay: data.endDelay,
        levelLink: data.levelLink,
        hasChild: data.hasChild,
        expand: data.expand,
        id: data.id,
        icon: data.icon,
        nodeValue: !data.hasChild ? data.nodeValue : '',
        weight: data.weight < 0 ? '' : data.weight,
        children: this.provideTreeData(flatData, data, level + 1),
      } as ITreeNodeInterface;
      if (parent != null)
        node.parent = {
          key: parent?.id.toString(),
          title: parent?.title,
        } as ITreeNodeInterface;

      result.push(node);
    }

    return result;
  }

  ngOnInit(): void {
    this.flatData = [];
    this._route.paramMap.subscribe(async m => {
      this.categoryId = Number(m.get('c'));
      await this.refreshTree();
    });
  }

  async refreshTree(key: string = null) {
    // this.getAllWbsData(key)
    //   .pipe(
    //     tap((resp: IResponseModel) => {
    //       if (resp.succeed) {
    //         this.flatData.push(...resp.data);
    //         this.nodes = this.provideTreeData(this.flatData);
    //       }
    //     })
    //   )
    //   .subscribe();
    this.loading = true;
    let req: IRequestModel;
    if (!key) {
      req = {
        action: this._wbsService.actions.GetWBS,
        method: ApiMethods.get,
      };
    } else {
      req = {
        action: this._wbsService.actions.GetWBS,
        method: ApiMethods.get,
        query: this._wbsService.encodeQueryData({ selfId: key }),
      };
    }
    let resp = await this._wbsService.request(req);
    tap(() => {
      this.loading = false;
    });
    if (resp.succeed) {
      this.flatData.push(...resp.data);
      this.nodes = this.provideTreeData(this.flatData);
    }
  }

  async getAllWbsData(parentId?: string) {
    this.loading = true;
    let req: IRequestModel;
    if (!parentId) {
      req = {
        action: this._wbsService.actions.GetWBS,
        method: ApiMethods.get,
      };
    } else {
      req = {
        action: this._wbsService.actions.GetWBS,
        method: ApiMethods.get,
        query: this._wbsService.encodeQueryData({ selfId: parentId }),
      };
    }
    let resp = await this._wbsService.request(req)
    tap(() => {
      this.loading = false;
    }),
      switchMap((resp: IResponseModel) => {
        if (resp.succeed) {
          return of(resp);
        } else {
          throw new Error('Failed to fetch data');
        }
      })
    return resp;
  }

  findNode(
    array: ITreeNodeInterface[],
    key: string
  ): ITreeNodeInterface | undefined {
    for (const node of array) {
      if (node.key === key) {
        return node;
      }
      if (node.children) {
        const found = this.findNode(node.children, key);
        if (found) {
          return found;
        }
      }
    }
    return undefined;
  }

  trackByKey(index: number, item: ITreeNodeInterface): string {
    return item.key;
  }

  openModal(data: ITreeNodeInterface, mode: 'Insert' | 'Edit' = 'Insert') {
    if (!data.levelLink) {
      return
    }
    let modal = this._modal.create({
      nzMask: true,
      nzClosable: true,
      nzCloseOnNavigation: true,
      nzMaskClosable: false,
      nzContent: RendererComponent,
      nzData: {
        // child: null,
        // parentId: null,
        // flowItem: {
        //   referenceCode: data.key,
        //   formName: data.levelLink,
        //   parentId: data.key,
        //   formMode: mode,
        // },
      },
      //nzTitle: `نام`,
      nzWrapClassName: 'data-entry-modal',
      nzFooter: '   ',
    });
    modal.componentInstance.formKey = data.levelLink;
    modal.componentInstance.constantFilters.push({
      key: '=WBS',
      value: data.key
    })
    modal.afterClose.subscribe(() => {
      //this.ngOnInit();
    });
  }

  onCreate() {
    const parentOptions = [
      { key: null, value: '' }, // Add empty title with null key
      ...this.flatData.map(d => ({
        key: d.id.toString(),
        value: `${d.title} (${d.wbsLevel})`
      }))
    ];

    let modal = this._modal.create({
      nzMask: true,
      nzClosable: true,
      nzCloseOnNavigation: true,
      nzMaskClosable: false,
      nzContent: WbsCreateComponent,
      nzTitle: this.g[this._language.lang].newBranch,
      nzWrapClassName: 'create-wbs-modal',
      nzFooter: '   ',
      nzWidth: '80%', // Set the width of the modal
    });

    modal.componentInstance.parentOptions = parentOptions;

    modal.afterClose.subscribe(() => {
      // this.ngOnInit();
    });
  }


  onEdit(data: ITreeNodeInterface) {
    const parentOptions = [
      { key: null, value: '' }, // Add empty title with null key
      ...this.flatData
        .filter((d) => d.id !== data.id)
        .map((d) => ({
          key: d.id.toString(),
          value: `${d.title} (${d.wbsLevel})`,
        })),
    ];

    let modal = this._modal.create({
      nzMask: true,
      nzClosable: true,
      nzCloseOnNavigation: true,
      nzMaskClosable: false,
      nzContent: WbsUpdateComponent,
      nzTitle: this.g[this._language.lang].edit,
      nzWrapClassName: 'update-wbs-modal',
      nzFooter: '   ',
      nzWidth: '80%', // Set the width of the modal
    });

    modal.componentInstance.input = data;
    modal.componentInstance.parentOptions = parentOptions;

    modal.componentInstance.updatedRecord.subscribe((updatedRecord: IWbs) => {
      // this.ngOnInit();
    });
  }

  async onDelete(data: ITreeNodeInterface) {
    this.loading = true;
    let resp = await this._wbsService
      .request({
        action: this._wbsService.actions.deleteWBS,
        method: ApiMethods.delete,
        query: this._wbsService.encodeQueryData({ id: data.key }),
      });
    if (resp.succeed) {
      this.loading = false;
      this._messageBox.success(this.g[this._language.lang].msg10);
      this.flatData = [];
      this.nodes = [];
      this.ngOnInit();
    } else {
      this.loading = false;
      this._messageBox.error(resp.message);
    }
  }

  async recalculate() {
    //................
    this.loading = true;
    let resp = await this._wbsService.request({
      action: this._wbsService.actions.recalculate,
      method: ApiMethods.get
    });
    this.loading = false;
    if (resp.succeed) {
      this.ngOnInit();
    }
    else {
      this.loading = false;
      this._messageBox.error(this.g[this._language.lang][resp.message]);
    }
  }
}
