import { HttpClient } from '@angular/common/http';
import { Inject, Injectable, Optional } from '@angular/core';
import { environment,BaseService } from 'common-services';

const actions = {  
  queryOnUdt: 'QueryOnUdt',
}
@Injectable()
export class UdtAdminService extends BaseService {
  override name: string = 'Udt';
  actions = actions;
  constructor() {
    super();
    this.baseUrl = environment.path;
  }
}
