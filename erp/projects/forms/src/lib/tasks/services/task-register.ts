import { HttpClient } from '@angular/common/http';
import { Inject, Injectable, Optional } from '@angular/core';
import { BaseService,environment  } from 'common-services';

const actions = {
  GetAllTask: 'GetAllTask',
  AddTask: 'AddTask',
  EditTask: 'EditTask',
  UpdateStatusTaskReminder:'UpdateStatusTaskReminder',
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
    //this.baseUrl = environment.loginPath;
  }
}

