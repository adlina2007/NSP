import { Injectable } from '@angular/core';
import { BaseService,environment } from 'common-services';

export const actions = {
  getCategories: 'GetCategories',     
  getDefaultArchive: 'GetDefaultArchive',
  addCategories: 'AddCategories',
  updateCategories: 'UpdateCategories',
  deleteCategories:'DeleteCategories',
  getAcssesRole:'GetAcssesRole',
}

@Injectable()
export class ArchiveCategoryService extends BaseService {
  override name: string = 'ArchiveCategory';
  actions = actions;

  constructor() {
      super();
      this.baseUrl = environment.archivePath;
  }
}