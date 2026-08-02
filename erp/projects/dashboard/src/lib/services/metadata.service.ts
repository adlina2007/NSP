import { Injectable, Optional } from '@angular/core';
import { BaseService,environment } from 'common-services';

const actions = {
  getMetaData: 'GetMetaData',

}
@Injectable()
export class FormsService extends BaseService {
  override name: string = 'Forms';
  actions = actions;
  constructor() {
    super();
    this.baseUrl = environment.path;
  }
}
