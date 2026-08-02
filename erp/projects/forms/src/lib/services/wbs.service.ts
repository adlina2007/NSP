import { Injectable } from '@angular/core';
import { BaseService } from 'common-services';

const actions = {
  createWBS: 'CreateWBS',
  deleteWBS: 'DeleteWBS',
  updateWBS: 'UpdateWBS',
  GetWBS: 'GetWBS',
  recalculate: 'Recalculate'
};

@Injectable()
export class WbsService extends BaseService {
  override name: string = 'Wbs';
  actions = actions;

  constructor() {
    super();
  }
}
