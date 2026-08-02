import {
  Component,
  ComponentRef,
  EventEmitter,
  OnDestroy,
  OnInit,
  Output,
  QueryList,
  ViewChildren,
  ViewContainerRef,
} from '@angular/core';
import { TabItem } from '../../models/tab.model';
import { ProfileNewComponent } from '../profile/profileNew.component';
import { globalization, LanguageService } from 'common-services';
import {
  InboxComponent,
  FlowDesignerInputCamundaComponent,
  FlowDesignerInputComponent,
  WorkFlowDesignListComponent,
  TableListComponent,
  OutboxComponent,
  FullCalendarComponent,
  RendererComponent,
  AppMenuSettingComponent,
  CreateFormComponent,
  RulesEngineComponent,
  LookupTypeComponent,
  ConstantValueComponent,
  FormSectionComponent,
} from 'forms';
import { NzMessageService } from 'ng-zorro-antd/message';

@Component({
  selector: 'tab-containerNew',
  standalone: false,
  templateUrl: './tab-containerNew.component.html',
  styleUrl: './tab-containerNew.component.scss',
})
export class TabContainerNewComponent implements OnDestroy, OnInit {
  selectedTabIndex = 0; // Default to first tab
  @Output() tabTitleW = new EventEmitter<string>();
  @Output() tabTitleR = new EventEmitter<string>();
  closeIndex = -1;
  showClose: boolean = false;
  g = globalization;
  selectTab(index: number): void {
    this.selectedTabIndex = index;
  }
  // همه placeholder ها در تب‌ها را جمع‌آوری می‌کنیم
  @ViewChildren('someForm', { read: ViewContainerRef })
  formContainers!: QueryList<ViewContainerRef>;
  // نگهداری ارجاع به فرم‌های ساخته‌شده (اختیاری)
  private componentRefs: Array<any> = [];
  tabs: TabItem[] = [];
  constructor(
    public _language: LanguageService,
    private _messageBox: NzMessageService,
  ) {}
  ngOnDestroy(): void {
    this.clearDynamicForms();
  }
  ngOnInit(): void {
    let desktop: TabItem = {
      // title: this.g[this._language.lang].dashboard,
      // key: 'dashboard',
      // type: 'dashboard'
      title: this.g[this._language.lang].desk,
      key: 'desktop',
      type: 'dashboard',
    };
    setTimeout(() => {
      this.addNewTab(desktop);
    }, 500);
  }
  async loadDynamicForms() {
    // پاک‌سازی قبل از بارگذاری مجدد
    this.clearDynamicForms();
    //try {
    this.formContainers.forEach(async (container, index) => {
      if (index == 0) {
        let c = this.tabs[index];
        this.CreateTabS(c, container);
      }
    });
    //} catch (e) { console.log('error: ', e); k0}
  }
  async CreateTabS(c: TabItem, container: ViewContainerRef) {
    if (c.key.toString().indexOf('*') > -1) {
      c.key = c.key.toString().substring(0, c.key.toString().indexOf('*'));
    }
    // console.log('c.key openFormSetting =>'+c.key.toString().substring(0,c.key.toString().indexOf('*')));
    switch (c.type) {
      case 'forms':
        switch (c.key) {
          case 'inbox':
            this.componentRefs.push(container.createComponent(InboxComponent));
            break;
          case 'RulesEngine':
            this.componentRefs.push(
              container.createComponent(RulesEngineComponent),
            );
            break;
          case 'lookupType':
            this.componentRefs.push(
              container.createComponent(LookupTypeComponent),
            );
            break;
          case 'ConstantValue':
            this.componentRefs.push(
              container.createComponent(ConstantValueComponent),
            );
            break;
          case 'formSection':
            this.componentRefs.push(
              container.createComponent(FormSectionComponent),
            );
            break;
          case 'outbox':
            this.componentRefs.push(container.createComponent(OutboxComponent));
            break;
          case 'task':
            this.componentRefs.push(
              container.createComponent(FullCalendarComponent),
            );
            break;
          case 'createForm':
            this.componentRefs.push(
              container.createComponent(CreateFormComponent),
            );
            break;
          case 'openFormSetting':
            const compRefs = container.createComponent(CreateFormComponent);
            this.componentRefs.push(compRefs);
            compRefs.instance.nzModalData = {
              isSubForm: false,
              tableName: c.formNameDb,
              parentEntityName: c.formNameDb,
            };
            compRefs.instance.tableName = c.formNameDb;

            break;
          case 'designerInput':
            this.componentRefs.push(
              container.createComponent(FlowDesignerInputComponent),
            );
            break;
          case 'designerInputCamundaEdit':
            const compRefFDICEdit = container.createComponent(
              FlowDesignerInputCamundaComponent,
            );
            this.componentRefs.push(compRefFDICEdit);
            let split = c.routeData.split('ϑ');
            compRefFDICEdit.instance.xml = split[0];
            compRefFDICEdit.instance.processId = split[1];
            compRefFDICEdit.instance.processKey = split[2];
            compRefFDICEdit.instance.isEditModal = true;
            compRefFDICEdit.instance.componentName =
              split[1] ?? 'NewInstance' + this.randomInt(1, 100).toString();

            break;
          case 'designerInputEdit':
            const compRefEdit = container.createComponent(
              FlowDesignerInputComponent,
            );
            this.componentRefs.push(compRefEdit);
            let splits = c.routeData.split('ϑ');
            compRefEdit.instance.modalData = {
              xml: splits[0],
              isEditModal: true,
              processId: splits[1],
            };
            break;
          case 'designerInputCamunda':
            const compRefFDIC = container.createComponent(
              FlowDesignerInputCamundaComponent,
            );
            this.componentRefs.push(compRefFDIC);
            compRefFDIC.instance.DataForm = c.key;
            compRefFDIC.changeDetectorRef.detectChanges();
            break;
          case 'WorkFlowDesignList':
            let refWorkFlowDesignList = container.createComponent(
              WorkFlowDesignListComponent,
            );
            this.componentRefs.push(refWorkFlowDesignList);
            refWorkFlowDesignList.instance.tabTitleW.subscribe((e) => {
              if (e?.length > 0) {
                this.tabTitleW.emit(e);
              }
            });
            break;
          case 'AddMenuSetting':
            this.componentRefs.push(
              container.createComponent(AppMenuSettingComponent),
            );
            break;
          case 'tablelist':
            let ref = container.createComponent(TableListComponent);
            this.componentRefs.push(ref);
            ref.instance.tabTitleW.subscribe((e) => {
              if (e?.length > 0) {
                this.tabTitleW.emit(e);
              }
            });
            break;
          default:
            const compRef = container.createComponent(RendererComponent);
            this.componentRefs.push(compRef);
            compRef.instance.formKey = c.key;
            for (let index = 0; index < c.filter?.length; index++) {
              compRef.instance.constantFilters.push({
                key: `=${c.filter[index].key}`,
                value: `${c.filter[index].value}`,
              });
            }
            compRef.changeDetectorRef.detectChanges();
            break;
        }
        break;
      case 'layout':
        switch (c.key) {
          case 'profile':
            const compRef2 = container.createComponent(ProfileNewComponent);
            this.componentRefs.push(compRef2);
            break;
        }
        break;
      case 'archive':
        switch (c.key) {
          case 'library':
            const module2 = await import('archive');
            this.componentRefs.push(
              container.createComponent(module2.LibraryComponent),
            );
        }
        break;
      case 'financial':
        switch (c.key) {
          case 'code-structure':
            const module2 = await import('financial');
            this.componentRefs.push(
              container.createComponent(module2.CodeStructureComponent),
            );
            break;
          case 'table-roles':
            const module3 = await import('financial');
            this.componentRefs.push(
              container.createComponent(module3.TableRolesComponent),
            );
            break;
        }
        break;
      case 'dashboard':
        switch (c.key) {
          case 'dashboard': {
            const module3 = await import('dashboard');
            this.componentRefs.push(
              container.createComponent(module3.MainDashboardComponent),
            );
            break;
          }
          case 'openCategurie': {
              
            const module3 = await import('dashboard');
            const compRef3 = container.createComponent(
              module3.DesktopComponent,
            );
             ;

            const instance = compRef3.instance as any; // typed as any if you don’t have a TS type here
            instance.selectedNodeRote = JSON.parse(c.routeData);
            this.componentRefs.push(compRef3);

            instance.tabTitleW.subscribe((e) => {
              if (e?.length > 0) {
                this.tabTitleW.emit(e);
              }
            });
            break;
          }
          case 'desktop': {
            const module3 = await import('dashboard');
            const compRef3 = container.createComponent(
              module3.DesktopComponent,
            );
            const instance = compRef3.instance as any; // typed as any if you don’t have a TS type here

            this.componentRefs.push(compRef3);
            instance.tabTitleW.subscribe((e) => {
              if (e?.length > 0) {
                this.tabTitleW.emit(e);
              }
            });
            break;
          }
          case 'resources': {
            const module3 = await import('dashboard');
            this.componentRefs.push(
              container.createComponent(module3.ResourcesComponent),
            );
            break;
          }
          case 'resource-list': {
            const module3 = await import('dashboard');
            let ref = container.createComponent(module3.ResourceListComponent);
            this.componentRefs.push(ref);

            ref.instance.tabTitleR.subscribe((e) => {
              if (e?.length > 0) {
                this.tabTitleW.emit(e);
              }
            });

            break;
          }
          case 'connections': {
            const module3 = await import('dashboard');
            this.componentRefs.push(
              container.createComponent(module3.ConnectionsComponent),
            );
            break;
          }
          case 'categories': {
            const module3 = await import('dashboard');
            this.componentRefs.push(
              container.createComponent(module3.CategoriesComponent),
            );
            break;
          }
        }
        break;
      case 'administration':
        switch (c.key) {
          case 'CompanyAdmin':
            const module3 = await import('administration');
            this.componentRefs.push(
              container.createComponent(module3.CompanyAdminComponent),
            );
        }
        break;
    }
  }
  clearDynamicForms() {
    // تخلیه همه فرم‌های دینامیک
    this.componentRefs.forEach((ref) => ref.destroy());
    this.componentRefs = [];

    // همچنین می‌توانید کانتینرها را صیقل دهیدs
    this.formContainers?.forEach((container) => container.clear());
  }
  async addNewTab(item: TabItem) {
    if (
      item.type.substring(0, 4) == 'http' ||
      item.type.substring(0, 5) == 'https'
    ) {
      //redirect new tab in browser
      //let linkURL = 'http://www.' + item.key;
      window.open(item.type + '//' + item.key, '_blank');
    } else {
      let isExists2 = false;
      let tIndex = null;
      let selectTab = null;
      let isExists = this.tabs.some(
        (t) => t.key == item.key && t.type == item.type,
      );
       
      for (let i = 0; i < this.tabs.length; i++) {
         
        if (
          this.tabs[i].key == 'openFormSetting' ||
          'designerInputCamundaEdit' ||
          'designerInputEdit' 
        ) {
          let formName = item.key
            .toString()
            .substring(
              item.key.toString().indexOf('*') + 1,
              item.key.toString().length,
            );
          if (
            this.tabs[i].key + '*' + this.tabs[i].title.split('_')[1] ==
            item.key
          ) {
             
            isExists2 = true;
            tIndex = i;
          }
        }
        if (
          this.tabs[i].key == 'openCategurie'
        ) {
          let formName = item.key
            .toString()
            .substring(
              item.key.toString().indexOf('*') + 1,
              item.key.toString().length,
            );
          if (this.tabs[i].key + '*' + this.tabs[i].title==item.key ) {
             
            isExists2 = true;
            tIndex = i;
          }
        }
      }

      if (!isExists && !isExists2) {
        this.tabs = [...this.tabs, item];
        this.formContainers?.notifyOnChanges();
      }
      if (tIndex == null) {
        selectTab = this.tabs.findIndex(
          (t) => t.key == item.key && t.type == item.type,
        );
      } else {
        selectTab = tIndex;
      }
      this.selectTab(selectTab);
    }
  }
  onTabChange(i: number) {
    this.formContainers.forEach(async (container, index) => {
      if (index == i) {
        let c = this.tabs[index];
        //check open and create this component before?
        if (
          this.componentRefs[index] &&
          !this.isComponentDestroyed(this.componentRefs[index])
        ) {
          return;
        }

        this.CreateTabS(c, container);
      }
    });
  }
  onTabTitleRReceived(title: string) {
    //console.log('onTabTitleRReceived');
    //this.tabTitleW.emit(title);
    let desktop: TabItem = {
      title: title.split('/')[2],
      key: title.split('/')[0],
      type: title.split('/')[1],
    };
    this.addNewTab(desktop);
  }
  // کمکی برای تشخیص اینکه آیا کامپوننت از بین رفته است
  private isComponentDestroyed(ref: ComponentRef<any>): boolean {
    return ref.hostView.destroyed;
  }
  onModalClosed(): void {
    this.showClose = false;
  }
  closeTab({ index }: { index: number }) {
    let close = true;
    //before close tab must check state form only in renderer component
    let t = this.tabs[index];
    if (t.type == 'forms' && t.key.toString().indexOf('.') > 0) {
      //it means renderer component
      let c = this.componentRefs[index];
      //state form:1- dirty t 2-pristine f 3-touch t
      if (
        c.instance.dataEntry?.myForm.touched &&
        !c.instance.dataEntry?.myForm.pristine &&
        c.instance.dataEntry?.myForm.dirty
      ) {
        this.closeIndex = index;
        //this._messageBox.info(this.g[this._language.lang].doYouWantToSaveChanges);
        //show modual
        this.showClose = true;
        close = false;
      }
    }
    if (close) {
      // Remove the tab from the array when close is clicked
      this.tabs.splice(index, 1);
      this.componentRefs.splice(index, 1);
    }
  }
  onCloseCancel() {
    // Remove the tab from the array when close is clicked
    this.tabs.splice(this.closeIndex, 1);
    this.componentRefs.splice(this.closeIndex, 1);
    this.showClose = false;
  }
  randomInt(min: number, max: number): number {
    return Math.floor(Math.random() * (max - min + 1)) + min;
  }

  onCloseConfirm() {
    this.showClose = false;
  }
  refresh(tab: any, index: any) {
    //refresh this tab
    let t = this.tabs[index];
    this.closeTab({ index: index });
    this.addNewTab(tab);
  }
}
