import { Component } from '@angular/core';
import {
  IArchiveBreadcrumbModel,
  IArchiveItemModel,
} from '../../models/archive-models';
import { DomSanitizer } from '@angular/platform-browser';
import { NzMessageService } from 'ng-zorro-antd/message';
import { NzModalService } from 'ng-zorro-antd/modal';
import {
  ApiMethods,
  environment,
  globalization,
  LanguageService,
} from 'common-services';
import { NewFolderComponent } from '../new-folder/new-folder.component';
import {
  PreviewComponent,
  ArchiveService,
  ArchiveCategoryService,
} from 'shareFormsArchive';
import { FormControl, FormGroup } from '@angular/forms';
import { IUserRolesModel, LoginRegisterService } from 'shareAdminAuthDashboard';

@Component({
  selector: 'library',
  templateUrl: './library.component.html',
  standalone: false,
})
export class LibraryComponent {
  loading: boolean = false;
  readonly rootName: string = 'Home';
  panels = [];
  switchValue = false;
   renameForm = new FormGroup({
    id: new FormControl(0),
    title: new FormControl(''),
  });
  form = new FormGroup({
    name: new FormControl(''),
    description: new FormControl(''),
    maxCapacity: new FormControl(0),
    id: new FormControl(0),
    roleAccess: new FormControl([], []),
  });

  selectedArchiveItem: IArchiveItemModel = {
    categoryId: 0,
    icon: '',
    id: 0,
    isZiped: false,
    size: 0,
    title: '',
    type: 'none',
    parentId: null,
    isDefault: false,
  };
  archiveClipboard: [
    {
      moving: boolean;
      selected: boolean;
      item: IArchiveItemModel;
    },
  ];
  modalTitle: string = '';
  archiveData: IArchiveItemModel[] = [];
  baseFileSize: number = 8 * 1024 * 1024;
  currentUploadingFileName: string = '';
  currentUploadingPercent: number = 0;
  uploading: boolean = false;
  g = globalization;
  addOrEditModal: boolean = false;
  renameModal: boolean = false;
  dataSource: IUserRolesModel[] = [];

  // Sample drive info - replace these with actual data
  driveUsagePercent = 10; // e.g., 30% used
  usedSpace = 10; // in GB
  totalCapacity = 100; // in GB

  get strokeColor(): string {
    if (this.driveUsagePercent < 50) {
      return '#2967FF'; // Green
    } else if (this.driveUsagePercent < 80) {
      return '#faad14'; // Orange
    } else {
      return '#f5222d'; // Red
    }
  }
  get progressColor(): string {
    if (this.driveUsagePercent < 50) {
      return '#ffffffff'; // Green
    } else if (this.driveUsagePercent < 80) {
      return '#faad14'; // Orange
    } else {
      return '#f5222d'; // Red
    }
  }
  constructor(
    private nzModalService: NzModalService,
    private domsanitizer: DomSanitizer,
    private messageService: NzMessageService,
    private archiveCategory: ArchiveCategoryService,
    private archive: ArchiveService,
    private archiveCategoryService: ArchiveCategoryService,
    private _Auth: LoginRegisterService,
    public _language: LanguageService,
  ) {}

  ngOnInit() {
    this.getPanels();
  }
  async openModalRename(data) {
    this.renameModal = true;
    this.renameForm.controls['title'].setValue(data.title);
    this.renameForm.controls['id'].setValue(data.id);
  }
  async closeModalRename() {
    this.renameModal = false;
  }
  async openModalAdd(isEdit?) {
    this.addOrEditModal = true;

    if (isEdit) {
      let model = this.getActivePanel();
      if (!model) {
        return;
      }
      let resp = await this.archiveCategoryService.request({
        action: this.archiveCategoryService.actions.getAcssesRole,
        method: ApiMethods.get,
        query: this.archive.encodeQueryData({ id: model.id }),
      });
      this.modalTitle = this.g[this._language.lang].editCategories;
      //
      var list = [];
      for (const role of resp.data) {
        list.push(role.roleId);
      }
      this.form.setValue({
        id: model.id,
        name: model.name,
        maxCapacity: model.maxCapacity,
        description: model.description,
        roleAccess: list,
      });
    } else {
      this.loading = false;
      this.modalTitle = this.g[this._language.lang].addCategories;
      this.form.reset();
    }
  }
  async getPanels() {
    let resp = await this.archiveCategory.request({
      action: this.archiveCategory.actions.getCategories,
      method: ApiMethods.get,
    });  
    if (!resp.succeed) {
      this.loading = false;
      return;
    }
    this.panels = [];
    for (const item of resp.data) {
      this.panels.push({
        active: false,
        breadcrumb: [
          {
            id: null,
            title: this.rootName,
          },
        ],
        description: item.description,
        currentParent: null,
        id: item.id,
        name: item.name,
        usedStoragePercent: item.usedStoragePercent.toFixed(3),
        maxCapacity: item.maxCapacity,
        defaultArchiveId: item.defaultArchiveId,
      });
    }
    this.getArchives(null);
    this.getAllRoles();
  }
  getActivePanel() {
    let panel = this.panels.find((p) => p.active);
    return panel;
  }
  async getArchives(parentId: number = null) {
    let resp = await this.archive.request({
      action: this.archive.actions.getByParent,
      method: ApiMethods.get,
      query: this.archive.encodeQueryData({
        parentId: parentId || '',
      }),
    });
    if (resp.succeed) {
      this.archiveData = resp.data;
    }
  }
  async getAllRoles() {
    let resp = await this._Auth.request({
      action: this._Auth.actions.getRoleListOnly,
      method: ApiMethods.get,
      //query: this._Auth.encodeQueryData({ phrase: '' })
    });
    this.dataSource = resp.data;
  }
  selectArchiveItem(item: IArchiveItemModel) {
    this.selectedArchiveItem = item;
  }
  archiveItemClick(item: IArchiveItemModel) {
    if (item.type == 'folder') {
      //open folder...
      //
      this.getArchives(item.id);
      //this.archiveData = this.archiveData.filter(x => x.parentId == item.id);
      let cat = this.panels.filter((p) => p.id == item.categoryId)[0];
      cat.currentParent = item.id;
      cat.breadcrumb.push({
        id: item.id,
        title: item.title,
      });
      this.panels = [...this.panels];
    } else if (item.type == 'file') {
      //download file...
      this.previewClick(item);
    }
  }

  breadcrumbClick(b: IArchiveBreadcrumbModel, panel: any) {
    this.getArchives(b?.id);
    let parentArchive = this.archiveData.filter((a) => a.id == b?.id)[0];
    if (parentArchive) {
      this.archiveItemClick(parentArchive);
    }

    let index = panel.breadcrumb.findIndex(
      (item) => item.id == (b ? b.id : null),
    );
    //
    panel.currentParent = b ? b.id : null;
    panel.breadcrumb.splice(index + 1);
  }

  copyItem(item: IArchiveItemModel) {
    if (!this.archiveClipboard) {
      this.archiveClipboard = [
        {
          moving: false,
          selected: true,
          item: item,
        },
      ];
    } else {
      this.archiveClipboard.forEach((item) => {
        item.selected = false;
      });
      this.archiveClipboard.push({
        moving: false,
        selected: true,
        item: item,
      });
    }
  }

  cutItem(item: IArchiveItemModel) {
    if (!this.archiveClipboard) {
      this.archiveClipboard = [
        {
          moving: true,
          selected: true,
          item: item,
        },
      ];
    } else {
      this.archiveClipboard.forEach((item) => {
        item.selected = false;
      });
      this.archiveClipboard.push({
        moving: true,
        selected: true,
        item: item,
      });
    }
  }

  pasteItem() {
    let index = 0;
    let selectedClipboard = null;
    this.archiveClipboard.find((item, i) => {
      if (item.selected == true) {
        index = i;
        selectedClipboard = item;
      }
    });
    if (selectedClipboard) {
      this.archiveClipboard.splice(index, 1);
    }
  }

  newFolderClick(e) {
    e.preventDefault();
    e.stopPropagation();
    let panel = this.getActivePanel();
    if (!panel) {
      return;
    }
    let newFolderModal = this.nzModalService.create({
      nzMask: true,
      nzClosable: true,
      nzMaskClosable: false,
      nzContent: NewFolderComponent,
      nzTitle: this.g[this._language.lang].createNewFolder, // 'ایجاد پوشه جدید',
      nzWrapClassName: 'new-folder-modal',
    });
    newFolderModal.afterClose.subscribe((data) => {
      this.archive.request({
        action: this.archive.actions.createFolder,
        method: ApiMethods.post,
        body: {
          categoryId: panel.id,
          parentId: panel.currentParent,
          title: data.folderName,
        },
      });
      this.getArchives(panel.currentParent);
    });
  }
  uploadFileClick(e) {
    e.preventDefault();
    let panel = this.getActivePanel();
    if (!panel) {
      return;
    }
    let file = document.getElementById(`upload-${panel.id}`);
    file.click();
  }

  storageProgressFormat(percent: number) {
    return this.g[this._language.lang].consumed + ' % ' + percent;
  }

  filterByCategory(id: number) {
    let cat = this.panels.filter((p) => p.id == id)[0];
    let archives = this.archiveData.filter(
      (item) => item.categoryId == id && item.parentId == cat.currentParent,
    );
    // console.log('archives --> ', archives);
    return archives;
  }
  previewClick(item: IArchiveItemModel) {
    let previewModal = this.nzModalService.create({
      nzMask: true,
      nzClosable: true,
      //nzMaskClosable: true,
      nzContent: PreviewComponent,
      nzTitle: this.g[this._language.lang].filePreview + ' ' + item.title,
      nzWrapClassName: 'preview-modal',
      nzData: {
        id: item.id,
        title: item.title,
      },
    });
  }
  async uploadChange(e: any) {
    let panel = this.getActivePanel();
    if (!panel) {
      return;
    }
    if (e.target.files?.length > 0) {
      let file = e.target.files[0];
      if (
        (panel.usedStoragePercent * panel.maxCapacity) / 100 + file.size >
        panel.maxCapacity
      ) {
        this.messageService.error(
          this.g[this._language.lang].thereIsNotEnoughSpace,
        );
        return;
      }
      if (file.size <= this.baseFileSize) {
        let dataToSave = new FormData();
        dataToSave.append('file', file);
        dataToSave.append('CategoryId', panel.id);
        if (panel.currentParent) {
          dataToSave.append('ParentId', panel.currentParent);
        }
        dataToSave.append('Title', file.name);
        let resp = await this.archive.request({
          action: this.archive.actions.postItem,
          method: ApiMethods.post,
          body: dataToSave,
          contentType: 'multipart/form-data',
        });
        if (resp.succeed) {
          this.getArchives(panel.currentParent);
        } else {
          this.loading = false;
          if (resp.message.substring(0, 3) == 'msg') {
            this.messageService.error(
              this.g[this._language.lang][resp.message],
            );
          } else {
            this.messageService.error(resp.message);
          }
        }
      } else {
        this.uploading = true;
        //file size is larger than 8 MB
        let partCount = Math.floor(file.size / this.baseFileSize) + 1;
        let j = 0;
        for (let i = 0; i < partCount; i++) {
          let chunk = file.slice(
            i * this.baseFileSize,
            (i + 1) * this.baseFileSize,
          );
          let dataToSave = new FormData();
          dataToSave.append('Index', i.toString());
          dataToSave.append('chunk', chunk);
          dataToSave.append('chunkName', file.name);
          dataToSave.append('TotalSize', file.size.toString());
          dataToSave.append('CategoryName', panel.name);
          (async (ii, d) => {
            let resp = await this.archive.request({
              action: this.archive.actions.postLargeItem,
              method: ApiMethods.post,
              body: d,
              contentType: 'multipart/form-data',
            });
            if (!resp.succeed) {
              return;
            }
            this.currentUploadingFileName = dataToSave
              .get('chunkName')
              .toString();
            this.currentUploadingPercent = +(
              (j * 100) /
              (partCount - 1)
            ).toFixed(2);

            if (j == partCount - 1) {
              let joinResp = await this.archive.request({
                action: this.archive.actions.joinChunks,
                method: ApiMethods.post,
                body: {
                  categoryId: panel.id,
                  chunkName: this.currentUploadingFileName,
                  parentId: panel.currentParent,
                  title: this.currentUploadingFileName,
                },
              });
              if (joinResp.succeed) {
                this.loading = false;
                let archiveId = joinResp.data.archiveId;

                this.uploading = false;
                this.getArchives(panel.currentParent);
              } else {
                this.loading = false;
                this.messageService.error(joinResp.message);
              }
            }
            j++;
          })(i, dataToSave);
        }
      }
    }
  }
  async setAsDefault(item: IArchiveItemModel) {
    let resp = await this.archive.request({
      action: this.archive.actions.setDefaultArchive,
      method: ApiMethods.post,
      body: {
        archiveId: item.id,
        categoryId: item.categoryId,
      },
    });
    this.loading = true;
    this.getArchives(item.parentId);
  }
  async deleteItemClick(item: IArchiveItemModel) {
    let resp = await this.archive.request({
      action: this.archive.actions.deleteArchive,
      method: ApiMethods.delete,
      query: this.archive.encodeQueryData({ id: item.id }),
    });
    this.loading = true;
    this.getArchives(item.parentId);
  }
  modalAddOrEditClose() {
    this.addOrEditModal = false;
  }
  modalClose() {
    this.uploading = false;
  }
  async saveOrEdit() {
    this.loading = true;
    var model = this.form.value;
    (model.roleAccess as any) = model.roleAccess.join('*');

    let resp = await this.archiveCategoryService.request({
      action: model.id
        ? this.archiveCategoryService.actions.updateCategories
        : this.archiveCategoryService.actions.addCategories,
      method: model.id ? ApiMethods.put : ApiMethods.post,
      body: model,
    });
    this.loading = false;
    this.addOrEditModal = false;
    if (resp.succeed) {
      this.messageService.success(
        model.id
          ? this.g[this._language.lang].msg11
          : this.g[this._language.lang].msg1,
      );
      this.getPanels();
    } else {
      this.loading = false;
      this.messageService.error(this.g[this._language.lang].msg23);
    }
  }
  async rename() {
    this.loading = true;
    var model = this.renameForm.value;


    let resp = await this.archive.request({
      action: this.archive.actions.rename,
      method: ApiMethods.put ,
      body: model,
    });
    this.loading = false;
    this.renameModal = false;
    if (resp.succeed) {
      this.messageService.success(
        model.id
          ? this.g[this._language.lang].msg11
          : this.g[this._language.lang].msg1,
      );
      this.getPanels();
    } else {
      this.loading = false;
      this.messageService.error(this.g[this._language.lang].msg23);
    }
  }
  switch(e) {
    this.switchValue != this.switchValue;
  }
  activePanel(item) {
    var filan = this.getActivePanel();
    if (filan) {
      filan.active = false;
    }
    item.active = true;
    this.getArchives(null);
  }
  async confirm(): Promise<void> {
    let panel = this.getActivePanel();
    if (!panel) {
      return;
    }
    this.archiveCategoryService.request({
      action: this.archiveCategoryService.actions.deleteCategories,
      method: ApiMethods.delete,
      query: this.archive.encodeQueryData({ id: panel.id }),
    });
    this.messageService.success(this.g[this._language.lang].msg10);
    this.panels = this.panels.filter((t) => t.id != panel.id);
  }
}
