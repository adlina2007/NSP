import { Injectable } from '@angular/core';
import { BaseService, environment } from 'common-services';

export const actions2 = {
  getItem: 'GetItem',
  postItem: 'PostItem',
  getByParent: 'GetByParent',
  createFolder: 'CreateFolder',
  rename: 'Rename',
  setDefaultArchive: 'SetDefaultArchive',
  deleteArchive: 'DeleteArchive',
  postItemByCategory: 'PostItemByCategory',
  postLargeItem: 'PostLargeItem',
  joinChunks: 'JoinChunks',
  joinItemChunks: 'JoinItemChunks',
};

@Injectable()
export class ArchiveService extends BaseService {
  override name: string = 'ArchiveItem';
  actions = actions2;

  constructor() {
    super();
    this.baseUrl = environment.archivePath;
  }
}
