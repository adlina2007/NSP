import {  Injectable } from '@angular/core';
import { BaseService } from  './base.service';

const actions = {
  GetAllTask: 'GetAllTask',
  AddTask: 'AddTask',
  EditTask: 'EditTask',
  GetTaskStatus:'GetTaskStatus',  
  GetTaskById: 'GetTaskById',
  AccessEdit:'AccessEdit',
  DeleteTask:'DeleteTask',
  GetJobs:'GetJobs',
  GetAllListTask:'GetAllListTask',
}

@Injectable()
export class TaskRegisterService extends BaseService {
  override name: string = 'Tasks';
  actions = actions;

  constructor() {
    super();
  }
}

