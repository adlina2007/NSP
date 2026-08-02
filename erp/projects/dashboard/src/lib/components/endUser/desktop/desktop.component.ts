import {
  Component,
  EventEmitter,
  OnChanges,
  OnInit,
  Output,
  SimpleChanges,
  ViewChild,
  ViewContainerRef,
} from '@angular/core';
import { NzModalService } from 'ng-zorro-antd/modal';
import { CategoriesService } from 'shareAdminAuthDashboard';
import {
  ApiMethods,
  IDBCoreTablesService,
  indexedDbDataStatus,
  ArraysService,
  globalization,
  LanguageService,
  AsyncService,
} from 'common-services';
import { ICategories } from '../../../models/categories.model';
import { NzTreeNode } from 'ng-zorro-antd/tree';
import { IWidgetsModel, widgetSize } from '../../../models/data.model';
import { IReportsModel } from '../../../models/reports.model';
import { IGroupedFields } from '../../../models/resource.model';
import { ReportsService } from '../../../services/reports.service';
import { Watch } from '../../../decorators/property-watch.decorator';
import { DomSanitizer } from '@angular/platform-browser';
import { firstValueFrom, ReplaySubject } from 'rxjs';
import { ActivatedRoute } from '@angular/router';
import { LoginRegisterService } from 'shareAdminAuthDashboard';
import { AddWidgetComponent } from '../../admin/components/addWidget/addWidget.component';
import { WidgetHttpService } from 'shareFormsArchive';

@Component({
  standalone: false,
  selector: 'desktop',
  templateUrl: 'desktop.component.html',
  styleUrl: 'desktop.component.scss',
})
export class DesktopComponent implements OnInit, OnChanges {
  @Output() tabTitleW: EventEmitter<string>;

  categories: ICategories[] = [];
  privateFilterWidget: Array<any> = [];
  loading: boolean = false;
  nodes: NzTreeNode[] = [];
  renderingNodes: NzTreeNode[] = [];
  openDownLevel: number = 100;
  openDownLevelLine: boolean = false;
  selectedNode?: NzTreeNode = null;
  selectedNodeRote?: any = null;
  isDashboard: boolean = false;
  filterClick: number = 0;
  filterRemove: any;
  @Watch() breadcrumb: NzTreeNode[] = [];
  breadcrumbShow: boolean = false;
  FilterDisplayShow: boolean = true;
  userInfo: any;
  widgets: IWidgetsModel[] = [];
  //reportWidgets: IWidgetsModel[] = [];
  widgetSizeClasses: any = widgetSize;
  filters = [];
  BGcolor: string[] = [
    '#fffcecff',
    '#fdf4ffff',
    '#eefdfcff',
    '#effdeeff',
    '#fff6f0ff',
    '#f0f8ffff',
    '#f9f1fdff',
    '#fffcecff',
    '#fdf4ffff',
    '#eefdfcff',
    '#effdeeff',
    '#fff6f0ff',
    '#f0f8ffff',
    '#f9f1fdff',
    '#fffcecff',
    '#fdf4ffff',
    '#eefdfcff',
    '#effdeeff',
    '#fff6f0ff',
    '#f0f8ffff',
    '#f9f1fdff',
    '#fffcecff',
    '#fdf4ffff',
    '#eefdfcff',
    '#effdeeff',
    '#fff6f0ff',
    '#f0f8ffff',
    '#f9f1fdff',
    '#fffcecff',
    '#fdf4ffff',
    '#eefdfcff',
    '#effdeeff',
    '#fff6f0ff',
    '#f0f8ffff',
    '#f9f1fdff',
    '#fffcecff',
    '#fdf4ffff',
    '#eefdfcff',
    '#effdeeff',
    '#fff6f0ff',
    '#f0f8ffff',
    '#f9f1fdff',
    '#fffcecff',
    '#fdf4ffff',
    '#eefdfcff',
    '#effdeeff',
    '#fff6f0ff',
    '#f0f8ffff',
    '#f9f1fdff',
    '#fffcecff',
    '#fdf4ffff',
    '#eefdfcff',
    '#effdeeff',
    '#fff6f0ff',
    '#f0f8ffff',
    '#f9f1fdff',
  ];

  filterList = [];
  filterData = [];
  reportFilters: { reportItem: IReportsModel; expression: IGroupedFields[] }[] =
    [];
  isVisible = false;
  isFromLogin = false;
  g = globalization;
  allNode: any;
  chartClickData: any;
  countInbox: number;
  handleNumber(event: number) {
    this.countInbox = event; // Assign the received number to a variable
  }
  countOutbox: number;
  handleNumber2(event: number) {
    this.countOutbox = event; // Assign the received number to a variable
  }
  iconLoaded: { [key: string]: boolean } = {};
  iconCache: { [key: string]: string } = {}; // stores the HTML or data for the icon, if you fetch HTML

  hasInbox: boolean = false;
  hasOutbox: boolean = false;
  inboxActive: boolean = true;
  outboxActive: boolean = true;
  //for show outbox archive
  IsOtherActive: boolean = false;

  language: string = 'fa';

  @ViewChild('inboxContainer', { read: ViewContainerRef })
  inboxContainer: ViewContainerRef;
  @ViewChild('outboxContainer', { read: ViewContainerRef })
  outboxContainer: ViewContainerRef;
  @ViewChild('archiveContainer', { read: ViewContainerRef })
  archiveContainer: ViewContainerRef;

  constructor(
    //public _flows: FlowsService, public asyncService: AsyncService,
    public identityService: LoginRegisterService,
    public _modal: NzModalService,
    public _categories: CategoriesService,
    public _widgets: WidgetHttpService,
    public _reports: ReportsService,
    public _idb: IDBCoreTablesService,
    public _Sanetizer: DomSanitizer,
    public route: ActivatedRoute,
    public _arraysService: ArraysService,
    public _language: LanguageService,
    private _async: AsyncService,
  ) {
    this.tabTitleW = new EventEmitter<string>();
  }
  onTabTitleReceived(title: string): void {
    //console.log('title input => ', title);
    //this.AppMain.goTo(title.split('/')[0] + '/' + title.split('/')[1], title.split('/')[2]);

    this.tabTitleW.emit(title);
    // this.tabTitleW.emit('');
  }
  onTabTitleWReceived(title: string): void {
    //console.log('title input => ', title);
    //this.AppMain.goTo(title.split('/')[0] + '/' + title.split('/')[1], title.split('/')[2]);
    this.tabTitleW.emit(title);
    // this.tabTitleW.emit('');
  }
  async ngOnInit() {
    this.applySettings();
    let _ = await this.loadCategory();
    if (this.selectedNodeRote) {
      this.loadNodeByRoute(this.selectedNodeRote);
      return;
    }
    this.filters = [];

    this.route.queryParams.subscribe(async (queryParams) => {
      const isDefault = queryParams['IsDefult']; // Access the 'IsDefult' query parameter

      if (isDefault) {
        //this.tabTitleW.emit('dashboard/dashboard/dashboard');
        this.isFromLogin = true;
        this.inboxActive = true;
        this.outboxActive = true;
        this.isFromLogin = true;

        if (this.userInfo.defaultCategoriesId && this.isFromLogin) {
          this.categoryNodeClick(
            this.findNodeByKey(
              this.renderingNodes,
              this.userInfo.defaultCategoriesId.toString(),
            ),
            true,
          );
        } else if (this.userInfo.defaultRout && this.isFromLogin) {
          this.tabTitleW.emit('dashboard/dashboard/dashboard');
        }
      }
      const categoryId = queryParams['category'] ? queryParams['category'] : 1;
      if (Number(categoryId) > 0 && !this.isFromLogin) {
        this.isDashboard = false;
        this.inboxActive = false;
        this.outboxActive = false;
        if (this.nodes?.length > 0) {
          this.categoryNodeClick(
            this.findNodeByKey(this.nodes, categoryId),
            true,
          );
        }
        if (categoryId == 1) {
          this.IsOtherActive = true;
        } else {
          this.IsOtherActive = false;
        }
      }
      //   else {
      //     this.isDashboard = true;
      //   }
      if (Number(categoryId) == 1071) {
        this.isDashboard = true;
        this.isFromLogin = false;
      }
    });
    //this.getInboxOutboxCount();
    window.localStorage.setItem('breadcrumb', '[]');
    if (this.hasInbox) {
      this.loadInbox();
    }
    if (this.hasOutbox) {
      this.loadOutbox();
    }
    if (this.outboxActive) {
      //this.loadArchive();
    }
  }
  trackByRenderingNodes(
    index: number,
    item: { key: string; title: string },
  ): string {
    return item.key;
  }
  loadIconsAfterNames(): void {
    // Ensure we only start after renderingNodes exists

    Promise.resolve().then(() => {
      for (const n of this.renderingNodes) {
        // If you already have the icon cached, just mark as loaded
        if (this.iconCache[n.key]) {
          console.log('icon loaded from cache...', new Date());
          this.iconLoaded[n.key] = true;
          continue;
        }
        // Start async icon loading for this key
        this.loadIconForKey(n.key);
      }
    });
  }
  async loadIconForKey(key: string): Promise<void> {
    this.iconLoaded[key] = false;
    // Example: asynchronous fetch (replace with your real service)
    let resp = await this._categories.request({
      action: this._categories.actions.getIcon,
      method: ApiMethods.get,
      query: this._categories.encodeQueryData({ Id: key }),
    });
    if (resp.succeed) {
      this.iconCache[key] = resp.data[0].icon; //iconHtml;  // store the HTML if you’re using innerHTML
      this.iconLoaded[key] = true;
    } else {
      this.iconLoaded[key] = true;
      // Optionally set a default icon in iconCache
    }
  }
  ngOnChanges(changes: SimpleChanges) {
    if (!changes['breadcrumb'].firstChange && changes['breadcrumb']) {
      let deletingIndexes = [];
      for (let i = 0; i < this.breadcrumb.length - 1; i++) {
        const item = this.breadcrumb[i];
        if (item.level == this.breadcrumb[this.breadcrumb.length - 1].level) {
          //this.breadcrumb.splice(i, 1);
          deletingIndexes.push(i);
        }
      }
      for (const index of deletingIndexes) {
        this.breadcrumb.splice(index, 1);
      }

      window.localStorage.setItem(
        'breadcrumb',
        JSON.stringify(this.breadcrumb),
      );
    }
  }
  getInboxOutboxCount() {
    // this._flows.request({
    //     action: this._flows.actions.InboxCount,
    //     method: ApiMethods.get
    // }).subscribe({
    //     next: async resp => {
    //         if (resp.succeed) {
    //             this.countInbox = resp.data;
    //         }
    //     },
    //     error: err => {
    //         console.error('inbox error --> ', this.g[this._language.lang][err.message]);
    //     }
    // });
    // this._flows.request({
    //     action: this._flows.actions.OutboxCount,
    //     method: ApiMethods.get
    // }).subscribe({
    //     next: async resp => {
    //         if (resp.succeed) {
    //             this.countOutbox = resp.data;
    //         }
    //     },
    //     error: err => {
    //         console.error('Outbox error --> ', this.g[this._language.lang][err.message]);
    //     }
    // });
  }
  changeFilterDisplay() {
    if (this.FilterDisplayShow) {
      let el = document.getElementById('FilterContent');
      let el2 = document.getElementById('FilterBTN');
      if (el) {
        el.classList.remove('Dshow');
        el.classList.add('Dhidden');
      }
      if (el2) {
        el2.classList.remove('Dshow');
        el2.classList.add('Dhidden');
      }
      this.FilterDisplayShow = false;
    } else {
      let el = document.getElementById('FilterContent');
      let el2 = document.getElementById('FilterBTN');
      if (el) {
        el.classList.remove('Dhidden');
        el.classList.add('Dshow');
      }
      if (el2) {
        el2.classList.remove('Dhidden');
        el2.classList.add('Dshow');
      }
      this.FilterDisplayShow = true;
    }
  }
  applySettings() {
    let appSettings = window.localStorage.getItem('settings');
    if (appSettings) {
      let appSettingsObject = JSON.parse(appSettings);

      if (appSettingsObject.hasInbox) {
        this.hasInbox = appSettingsObject.hasInbox;
      }
      if (appSettingsObject.hasOutbox) {
        this.hasOutbox = appSettingsObject.hasOutbox;
      }
      if (appSettingsObject.openDownLevel) {
        this.openDownLevel = appSettingsObject.openDownLevel;
      }
      if (appSettingsObject.breadcrumb) {
        this.breadcrumbShow = appSettingsObject.breadcrumb;
      }
    }

    this.language = window.localStorage.getItem('language');
  }
  updateWidget(e) {
    if (e) {
      this.filters = [];
      this.filterList = [];
      this.filterData = [];
      this.getWidgets();
    }
  }
  deleteWidget(e) {
    if (e) {
      this.widgets = this.widgets.filter((widget) => widget.id != e);
    }
  }
  openCategurie(e) {
    if (e) {
      this.tabTitleW.emit(e);
    }
  }
  updatePrivateFilter(e) {
    if (e && e.length > 0) {
      // this.privateFilterWidget = [];

      this.filterData = [];
      this.filters = [];
      this.filterList = [];
      var privateArray = [];
      e.forEach((element) => {
        if (element.value == '') {
          element.value = ' ';
        }
        privateArray = [...privateArray, element];
      });
      this.privateFilterWidget = privateArray;
      //    setTimeout(() => {
      //         this.filterClick++;
      //    }, 1000);
    }
  }
  openRoute(item) {
    var route =
      '/dashboard/openCategurie*' +
      item.title +
      '/' +
      item.title +
      '/θ' +
      JSON.stringify(item);
    this.tabTitleW.emit(route);
  }
  chartClick(e) {
    this.chartClickData = e;
  }
  hasChartType(): boolean {
    return this.widgets.some((widget) => widget.cartType === 'Chart');
  }
  GetWidgetsGrid(): IWidgetsModel[] {
    return this.widgets.filter(
      (widget) => widget.cartType === 'Grid' || widget.cartType === 'Map',
    );
  }
  GetWidgetsReport(): IWidgetsModel[] {
    return this.widgets.filter((widget) => widget.cartType === 'Report');
  }
  GetWidgetsForm(): IWidgetsModel[] {
    return this.widgets.filter((widget) => widget.cartType === 'Form');
  }
  GetWidgetsEvents(): IWidgetsModel[] {
    return this.widgets.filter((widget) => widget.cartType === 'Event');
  }
  GetWidgetsImage(): IWidgetsModel[] {
    return this.widgets.filter((widget) => widget.cartType === 'Image');
  }
  GetWidgetsFlow(): IWidgetsModel[] {
    return this.widgets.filter((widget) => widget.cartType === 'Flow');
  }
  GetWidgetsNumber(): IWidgetsModel[] {
    return this.widgets.filter((widget) => widget.cartType === 'Number');
  }
  GetWidgetsFilter(): IWidgetsModel[] {
    return this.widgets.filter((widget) => widget.cartType === 'Filter');
  }
  GetWidgetsFilterAll(): IWidgetsModel[] {
    return this.widgets.filter(
      (widget) =>
        widget.cartType === 'Filter' &&
        widget.filterConfig[0].configIdFilter == null,
    );
  }
  loadNodeByRoute(item) {
    var find = this.findNodeByKey(this.nodes, item.key);
    this.categoryNodeClick(find);
  }

  categoryNodeClick(item: NzTreeNode, isDefult?: boolean) {
    this.selectedNode = item;
    if (item) {
      this.renderingNodes = item.getChildren();
      this.loadIconsAfterNames();
      if (isDefult && item.level != 0) {
        var parnetnode = this.findNodeByKey(this.allNode, item.parentNode.key);
        this.breadcrumb = [...this.breadcrumb, parnetnode];
        this.breadcrumb = [...this.breadcrumb, item];
        this.getWidgets();
        this.openDownLevelLine = false;
      } else if (item.level >= this.openDownLevel) {
        this.route.queryParams.subscribe(async (queryParams) => {
          const categoryId = queryParams['category'];
          if (Number(categoryId) > 0) {
            if (this.nodes?.length > 0) {
              this.breadcrumb = [...this.breadcrumb, item];
              item = this.findNodeByKey(this.nodes, categoryId);
              this.renderingNodes = item.getChildren();
              this.getWidgets();
            }
          }
        });
        this.openDownLevelLine = true;
      } else {
        this.openDownLevelLine = false;
        this.breadcrumb = [...this.breadcrumb, item];
        this.getWidgets();
        this.isDashboard = true;
      }
    }
  }
  async loadCategory() {
    this.loading = true;
    let subject = new ReplaySubject<any>();
    let response = await this.identityService.request({
      action: this.identityService.actions.myProfile,
      method: ApiMethods.get,
    });
    this.userInfo = response.data;
    let resp = await this._categories.request({
      action: this._categories.actions.GetAllWithoutIcon,
      method: ApiMethods.post,
    });
    this.loading = false;
    this.categories = resp.data;
    if (resp.succeed) {
      this.nodes = this.provideTreeData(resp.data, null, 0);
      this.renderingNodes = [...[], ...this.nodes];
      this.allNode = this.renderingNodes;
      subject.next(true);
      this.loadIconsAfterNames();
    } else {
      subject.next(false);
    }
    return firstValueFrom(subject);
  }
  breadcrumbClick(item: NzTreeNode) {
    //set parent of node children if in setting.json openLevel was 1 or more
    this.filterData = [];
    this.filters = [];
    this.filterList = [];
    this.selectedNode = item;
    this.renderingNodes = item.getChildren();
    let index = this.breadcrumb.indexOf(item);
    while (this.breadcrumb.length > index + 1) {
      this.breadcrumb.pop();
    }

    //this.getWidgets();
    //******************************************************************** */
    if (item.level >= this.openDownLevel) {
      this.route.queryParams.subscribe(async (queryParams) => {
        const categoryId = queryParams['category'];
        if (Number(categoryId) > 0) {
          if (this.nodes?.length > 0) {
            this.breadcrumb = [...this.breadcrumb, item];
            item = this.findNodeByKey(this.nodes, categoryId);
            this.renderingNodes = item.getChildren();
            this.getWidgets();
          }
        }
      });
      this.openDownLevelLine = true;
    } else {
      this.openDownLevelLine = false;
      if (!this.breadcrumb.includes(item))
        this.breadcrumb = [...this.breadcrumb, item];
      this.getWidgets();
    }
    this.loadIconsAfterNames();
  }
  backToList() {
    this.selectedNode = null;
    this.renderingNodes = [...[], ...this.nodes];
    this.breadcrumb = [];
    this.widgets = [];
    this.filterData = [];
    this.filters = [];
    this.filterList = [];
    this.loadIconsAfterNames();
    this.isDashboard = false;
  }
  openFields(item: IReportsModel) {
    //
    let modal = this._modal.create({
      nzMask: true,
      nzClosable: true,
      nzCloseOnNavigation: true,
      nzMaskClosable: false,
      //nzContent: ResourceFiltersContainerComponent,
      nzData: {
        fromModal: true,
        resourceIds: item.resourceIds,
        expressions: this.reportFilters.find((f) => f.reportItem.id == item.id)
          ?.expression,
      },
      nzTitle: this.g[this._language.lang].filters,
      nzWrapClassName: 'resource-filter-modal',
      nzFooter: '    ',
    });
    modal.afterClose.subscribe((e) => {
      if (!e) {
        return;
      } else {
        if (e?.length > 0) {
          if (this.reportFilters.find((f) => f.reportItem == item)) {
            this.reportFilters.find((f) => f.reportItem == item).expression = e;
          } else {
            this.reportFilters.push({ reportItem: item, expression: e });
          }
          item.hasFilter = true;

          this.saveFilter(item, e);
        }
      }
    });
  }
  async saveFilter(report: IReportsModel, filters: IGroupedFields[]) {
    let existing = JSON.parse(
      await this._idb.readData('Filters', report.templateCode),
    );
    if (existing && existing.length > 0) {
      //................
      await this._idb.remove('Filters', report.templateCode);
    }
    this._idb.addData('Filters', {
      jsonData: JSON.stringify(filters),
      status: indexedDbDataStatus.stable,
      request: report.templateCode,
    });
  }
  getCategoryIcon(id: string) {
    return this.categories.find((c) => c.id.toString() == id).icon;
  }
  toggleInbox() {
    this.inboxActive = !this.inboxActive;
  }
  toggleOutbox() {
    this.outboxActive = !this.outboxActive;
  }
  findNodeByKey(tree: any[], key: any): any | null {
    const searchNode = (nodes: any[]): any | null => {
      for (const node of nodes) {
        if (node.key == key) {
          return node; // Found the node
        }
        if (node.children && node.children.length > 0) {
          const result = searchNode(node.children); // Recursively search in children
          if (result) {
            return result; // Return the found node
          }
        }
      }
      return null; // Return null if not found
    };

    return searchNode(tree); // Start the search
  }
  provideTreeData(
    flatData: ICategories[],
    parent?: ICategories,
    level?: number,
  ): NzTreeNode[] {
    let nodeData = flatData.filter((d) => d.parentId == parent?.id);

    let result: NzTreeNode[] = [];
    for (const data of nodeData) {
      let node = new NzTreeNode({
        key: data.id.toString(),
        title: data.name,
        children: this.provideTreeData(flatData, data, level + 1),
      });
      node.level = level;
      node.parentNode = new NzTreeNode({
        key: parent?.id.toString(),
        title: parent?.name,
      });
      result.push(node);
    }

    return result;
  }
  async getWidgets() {
    this.loading = true;
    this.widgets = [];
    let resp = await this._widgets.request({
      action: this._widgets.actions.get,
      method: ApiMethods.get,
      query: this._widgets.encodeQueryData({
        categoryId: this.selectedNode.key,
      }),
    });
    {
      if (resp.succeed) {
        this.widgets = resp.data;

        if (this.selectedNodeRote?.subFilterId) {
          const index = this.widgets.findIndex(
            (item) => item.id === this.selectedNodeRote.subFilterId,
          );

          if (
            index !== -1 &&
            this.widgets[index].filterConfig &&
            this.widgets[index].filterConfig.length > 0
          ) {
            this.widgets[index].filterConfig[0].defultValue =
              this.selectedNodeRote.value;
          }
        }
        if (this.selectedNodeRote?.filter) {
          this.selectedNodeRote.filter.forEach((keys: any) => {
             
            const index = this.widgets.findIndex(
              (item) =>
                item.cartType == 'Filter' &&
                item.filterConfig[0]?.name === keys.Name,
            );
            if (
              index !== -1 &&
              this.widgets[index].filterConfig &&
              this.widgets[index].filterConfig.length > 0
            ) {
              if (keys.valueFrom) {
                this.widgets[index].filterConfig[0].defultValue =
                  keys.valueFrom;
              }
              if (keys.valueTo) {
                this.widgets[index].filterConfig[0].defultValueTo =
                  keys.valueTo;
              }
              if (keys.value) {
                this.widgets[index].filterConfig[0].defultValue = keys.value.toString();
              }
            }
          });
        }

        this.loading = false;

        // this.reportWidgets = resp.data.filter(w => w.cartType == 'Report');
      } else {
        this.loading = false;

        console.error('widget resp error --> ', resp);
      }
    }
  }
  filter(e) {
    if ((e.value && e.value.length != 0) || e.valueFrom || e.valueTo) {
      this.filters.push({
        name: e.Title,
        id: e.Id,
        val: e.value ? e.value : e,
        lable: e.label ? e.label : null,
        isPrivate: e.isPrivate,
      });
      this.filterList.push(e);
      this.filters = this._arraysService.getDistinctByField(
        this.filters.reverse(),
        'id',
      );
      this.filterData = this.filterList;
    }
  }
  showModal(): void {
    this.isVisible = true;
    let modal = this._modal.create({
      nzMask: true,
      nzClosable: true,
      nzCloseOnNavigation: true,
      nzMaskClosable: false,
      nzContent: AddWidgetComponent,
      nzData: { categoryFieldId: this.selectedNode.key, widgets: this.widgets },
      nzTitle: this.g[this._language.lang].selectWidget,
      nzWrapClassName: '',
      nzFooter: '   ',
      nzWidth: '70vw',
    });
    modal.afterClose.subscribe((e) => {
      this.getWidgets();
      this.filterData = [];
      this.filters = [];
      this.filterList = [];
      if (e) {
      } else {
      }
    });
  }
  filterChart() {
    this.filterData = [];
    this.filters = [];
    this.filterList = [];
    this.filterClick++;
  }
  async removeFilter(index, id) {
    this.filters.splice(index, 1);
    this.filterRemove = -1;
    // // setTimeout(() => {
    // // this.filterRemove = -1;

    // // }, 1000);
    await this._async.wait(1000);
    this.filterRemove = id;

    this.filterChart();
  }

  loadInbox() {
    //import('./inbox.component').then(component => {this.inboxContainer.createComponent(component.InboxComponent);});
  }
  loadOutbox() {
    //import('./outbox.component').then(component => {this.outboxContainer.createComponent(component.OutboxComponent);});
  }
}
