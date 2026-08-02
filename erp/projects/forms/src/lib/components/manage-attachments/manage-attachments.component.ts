import { Component, Input, OnInit } from '@angular/core';
import { DomSanitizer } from '@angular/platform-browser';
import { NzMessageService } from 'ng-zorro-antd/message';
import { NzModalService } from 'ng-zorro-antd/modal';
import { ApiMethods, IResponseModel, IArchiveItemModel, globalization, LanguageService } from 'common-services';
import { ArchiveCategoryService } from 'shareFormsArchive';
import { ArchiveService } from 'shareFormsArchive';
import { PreviewComponent ,EntityArchiveService} from 'shareFormsArchive';
import { IFormsMetadata } from '../../models/data.models';
import { FormsHttpService } from 'common-services';
import { iconKeys } from 'common-modules';

export interface IFormFileModel {
  controlName: string;
  file: File | null;
  archiveId: number;
  archiveTitle: string;
  thumbnailUrl?: string; // Optional property for thumbnail URL
}

@Component({
  selector: 'app-manage-attachments',
  templateUrl: './manage-attachments.component.html',
  styleUrls: ['./manage-attachments.component.scss'],
  standalone: false
})
export class ManageAttachmentsComponent implements OnInit {
  @Input() record: any;
  @Input() formKey: string;
  @Input() parentId: number;
  @Input() isReadonly: boolean;

  files: IFormFileModel[] = [];
  selectedFiles: File[] = [];
  iconKeys = iconKeys;  

  archiveData: IArchiveItemModel[] = [];
  baseFileSize: number = 8 * 1024 * 1024;
  currentUploadingFileName: string = '';
  currentUploadingPercent: number = 0;
  uploading: boolean = false;
  archiveCategory: any = {};
  loading: boolean = false;
  formMetadata: IFormsMetadata = {
    fields: [],
    entityName: '',
    schemaName: '',
    tableName: '',
    validators: [],
    fieldFormations: [],
    specialConstraints: [],
    isSys:false
  };
  g = globalization;
  constructor(
    private _nzModalService: NzModalService,
    private _domsanitizerService: DomSanitizer,
    private _archiveCategoryService: ArchiveCategoryService,
    private _formsService: FormsHttpService,
    private _messageBoxService: NzMessageService,
    private _archiveService: ArchiveService,
    private _entityArchiveService: EntityArchiveService,
    public _language: LanguageService
  ) { }
  ngOnInit() {
    this.queryOnFiles();
    this.getForm(this.formKey);
    this.createArchiveTable(this.formKey);
  }
  async queryOnFiles() {
    let recordId = this.record[this.formKey.split('.')[1] + '_Id'];
    if (this.formKey == 'dbo.Tasks') { recordId = this.record; }
    let resp = await this._entityArchiveService.request({
      action: this._entityArchiveService.actions.queryOnArchives,
      method: ApiMethods.get,
      query: this._entityArchiveService.encodeQueryData({ entityName: this.formKey, recordId: recordId })
    });
    if (resp.succeed && resp.data.length > 0) {
      this.files = [];
      let archivesJson = JSON.parse(resp.data);

      for (const item of archivesJson) {
        if (item.ArchiveTitle.indexOf('.jpeg') > -1 ||
          item.ArchiveTitle.indexOf('.jpg') > -1 ||
          item.ArchiveTitle.indexOf('.png') > -1) {
          let resp2 = await this._archiveService.request<Blob>({
            action: this._archiveService.actions.getItem,
            method: ApiMethods.get,
            query: this._archiveService.encodeQueryData({ id: item.ArchiveId }),
            respType: 'blob'
          });
          if (resp2?.size) {
            const url = this._domsanitizerService.bypassSecurityTrustResourceUrl(window.URL.createObjectURL(resp2)) as string;
            this.files.push({
              controlName: item.FormControlName,
              file: null,
              thumbnailUrl: url,
              archiveId: item.ArchiveId,
              archiveTitle: item.ArchiveTitle
            });
          } else {
            this.files.push({
              controlName: item.FormControlName,
              file: null,
              thumbnailUrl: null,
              archiveId: item.ArchiveId,
              archiveTitle: item.ArchiveTitle
            });
          }
        }
        else {
          this.files.push({
            controlName: item.FormControlName,
            file: null,
            thumbnailUrl: null,
            archiveId: item.ArchiveId,
            archiveTitle: item.ArchiveTitle
          });
        }
      }
    }
  }
  async deleteItemClick(item: any) {
    this.loading = true;
    let recordId = this.record[this.formKey.split('.')[1] + '_Id'];
    if (this.formKey == 'dbo.Tasks') { recordId = this.record; }
    let resp = await this._entityArchiveService.request({
      action: this._entityArchiveService.actions.deleteEntityArchive,
      method: ApiMethods.post,
      body: {
        recordId: recordId,
        entityName: this.formKey,
        formControlName: null,
        archiveId: item.archiveId
      }
    });
    if (resp.succeed) {
      let resp2 = await this._archiveService.request({
        action: this._archiveService.actions.deleteArchive,
        method: ApiMethods.delete,
        query: this._archiveService.encodeQueryData({ id: item.archiveId })
      });
      this.loading = false;
      if (resp2.succeed) {
        this.queryOnFiles();
      }
      else {
        this._messageBoxService.error(this.g[this._language.lang].notPossibleDeleteFile);
      }
    } else {
      this.loading = false;
      this._messageBoxService.error(this.g[this._language.lang].notPossibleDeleteFile);
      console.error('remove file error --> ', resp.message);
    }
  }
  archiveItemClick(item: any) {
    this.previewClick(item);
  }
  previewClick(item: any) {
    this._nzModalService.create({
      nzMask: true,
      nzClosable: true,
      nzContent: PreviewComponent,
      nzTitle: this.g[this._language.lang].filePreview + item.archiveTitle,
      nzWrapClassName: 'preview-modal',
      nzData: {
        id: item.archiveId,
        title: item.archiveTitle
      }
    });
  }
  async getForm(tableName?: string) {

    let form: IResponseModel = await this._formsService.request({
      action: this._formsService.actions.getFormMetaData,
      method: ApiMethods.get,
      query: this._formsService.encodeQueryData({
        formKey: this.formKey
        // TableName: tableName ? tableName.split('.')[1] : this.formKey.split('.')[1]
        // , Schema: tableName ? tableName.split('.')[0] : this.formKey.split('.')[0]
      })
    });
    if (form.succeed) {
      this.formMetadata = form.data;
      this.getCategory(this.formMetadata.entityName);
    }
    else {
      this._messageBoxService.error(form.message);
    }
  }
  async createArchiveTable(tableName?: string) {
    const myArray = tableName.split(".");
    tableName = myArray[1];
    console.log('tableName=> ' + tableName);

    let model = {
      entityName: tableName
      // entityName: 'testFileAttachment'
    }
    let resp = await this._formsService.request({
      action: this._formsService.actions.CreateArcArchiveTable,
      method: ApiMethods.post,
      body: model
    });
    if (resp.succeed) {
    }
    else {
    }
  }
  async getCategory(name: string) {
    let resp = await this._archiveCategoryService.request({
      action: this._archiveCategoryService.actions.getCategories,
      method: ApiMethods.get,
      query: this._archiveCategoryService.encodeQueryData({ name: name })
    });
    if (resp.succeed && resp.data.length > 0) {
      this.archiveCategory = resp.data[0];
    }
  }
  async confirmUpload() {
    console.log('confirm upload');
    let file = this.selectedFiles[0];
    if (this.archiveCategory.usedStoragePercent
      && ((this.archiveCategory.usedStoragePercent * this.archiveCategory.maxCapacity / 100) + file.size > this.archiveCategory.maxCapacity)) {
      this._messageBoxService.error(this.g[this._language.lang].thereIsNotEnoughSpace);
      return;
    }
    if (file.size <= this.baseFileSize) {
      this.uploading = true;
      let dataToSave = new FormData();
      dataToSave.append('CategoryName', this.formMetadata.entityName);
      // file size is less than 8 MB
      dataToSave.append('file', file);
      let resp = await this._archiveService.request<any>({
        action: this._archiveService.actions.postItemByCategory,
        method: ApiMethods.post,
        body: dataToSave,
        contentType: 'multipart/form-data'
      });
      this.uploading = false;
      if (resp.succeed) {       
        let archiveId = resp.data.archiveId;
        //....................save archive related data.....................
        let recordId = this.record[this.formKey.split('.')[1] + '_Id'];
        if (this.formKey == 'dbo.Tasks') { recordId = this.record; }
        let entityArchiveResp = await this._entityArchiveService.request({
          action: this._entityArchiveService.actions.saveEntityArchive,
          method: ApiMethods.post,
          body: {
            recordId: recordId,
            archiveId: archiveId,
            entityName: this.formKey,
            formControlName: null,
            archiveTitle: file.name
          }
        });
        
        if (entityArchiveResp.succeed) {
          this._messageBoxService.success(this.g[this._language.lang].fileUploadedSuccessfully);
          this.removeSelectedFile();
          this.queryOnFiles();
        }
      }
    }
    else {
      this.uploading = true;
      //file size is larger than 8 MB
      let partCount = Math.floor(file.size / this.baseFileSize) + 1;
      console.log('part count --> ', partCount);
      let j = 0;
      for (let i = 0; i < partCount; i++) {
        let chunk = file.slice(i * this.baseFileSize, (i + 1) * this.baseFileSize);
        let dataToSave = new FormData();
        dataToSave.append('CategoryName', this.formMetadata.entityName);
        dataToSave.append('Index', i.toString());
        dataToSave.append('chunk', chunk);
        dataToSave.append('totalSize', file.size.toString());
        dataToSave.append('chunkName', file.name);
        (async (ii, d) => {
          let resp2 = await this._archiveService.request({
            action: this._archiveService.actions.postLargeItem,
            method: ApiMethods.post,
            body: d,
            contentType: 'multipart/form-data'
          });
          console.log('chunk resp2 --> ', resp2.data, ii, j, (j * 100 / (partCount - 1)));
          this.currentUploadingFileName = dataToSave.get('chunkName').toString();
          this.currentUploadingPercent = +(j * 100 / (partCount - 1)).toFixed(2);
          if (j == partCount - 1) {
            console.log('it is done...');
            let joinResp = await this._archiveService.request({
              action: this._archiveService.actions.joinChunks,
              method: ApiMethods.post,
              body: {
                categoryName: this.formMetadata.entityName,
                chunkName: this.currentUploadingFileName
              }
            });
            console.log('join done. --> ', joinResp.data);
            let archiveId = joinResp.data.archiveId;
            //....................save archive related data.....................
            let recordId = this.record[this.formKey.split('.')[1] + '_Id'];
            if (this.formKey == 'dbo.Tasks') { recordId = this.record; }
            let entityArchiveResp = await this._entityArchiveService.request({
              action: this._entityArchiveService.actions.saveEntityArchive,
              method: ApiMethods.post,
              body: {
                recordId: recordId,
                archiveId: archiveId,
                entityName: this.formKey,
                formControlName: null,
                archiveTitle: file.name
              }
            });
            this.uploading = false;
            this._messageBoxService.success(this.g[this._language.lang].fileUploadedSuccessfully);
            this.removeSelectedFile();
            this.queryOnFiles();
          }
          j++;
        })(i, dataToSave);
      }
    }
  }
  async getArchives(parentId: number = null) {
    let resp = await this._archiveService.request({
      action: this._archiveService.actions.getByParent,
      method: ApiMethods.get,
      query: this._archiveService.encodeQueryData({
        parentId: parentId || ''
      })
    }); if (resp.succeed) {
      this.archiveData = resp.data
    }
  }
  uploadFileClick(e) {
    e.preventDefault();
    const fileInput = document.getElementById('uploader') as HTMLElement;
    fileInput.click();
  }
  uploadChange(e: any) {
    const files = e.target.files;
    if (files && files.length > 0) {
      this.uploadFile(files);
    }
  }
  onDragOver(event: DragEvent) {
    event.preventDefault();
  }
  onDrop(event: DragEvent) {
    event.preventDefault();
    const files = event.dataTransfer?.files;
    if (files && files.length > 0) {
      this.uploadFile(files);
    }
  }
  uploadFile(files: FileList) {
    this.selectedFiles = Array.from(files).slice(0, 1); // Only keep the first file for single file upload
    console.log(this.selectedFiles);
  }
  removeSelectedFile() {
    this.selectedFiles = [];
    console.log('File removed');
  }
}

