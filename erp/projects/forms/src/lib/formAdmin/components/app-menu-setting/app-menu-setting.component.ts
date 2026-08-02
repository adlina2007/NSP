import { Component } from '@angular/core';
import { ApiMethods, globalization, environment, LanguageService } from 'common-services';
import { AppMenuService } from 'shareAdminAuthDashboard';
import { TestService } from 'common-services';
import { FormAdminService } from '../../services/form-admin.service';
import { FormControl, FormGroup } from '@angular/forms';

export interface TreeNodeInterface {
  id: number;
  parentId: number | null;
  key: string;
  displayName: string;
  icon?: string;
  priority?: number;
  route?: string;
  isSide: boolean;
  level?: number;
  expand?: boolean;
  children?: TreeNodeInterface[];
  parent?: TreeNodeInterface;
}

@Component({
  selector: 'app-menu-setting',
  templateUrl: './app-menu-setting.component.html',
  styleUrls: ['./app-menu-setting.component.scss'],
  standalone: false
})
export class AppMenuSettingComponent {
  g = globalization;
  listOfMapData: TreeNodeInterface[] = [];
  flatData: any[] = [];
  isModalVisible = false;
  showCol4One: boolean = true;
  showCol4Two: boolean = false;
  listTable: any;
  modalTitle: string = '';
  isEdit: boolean = false;
  mapOfExpandedData: { [key: string]: TreeNodeInterface[] } = {};
  
  myForm: FormGroup = new FormGroup({
    id: new FormControl(0),
    parentId: new FormControl(null),
    icon: new FormControl(''),
    displayName: new FormControl(''),
    priority: new FormControl(0),
    route: new FormControl(''),
    isSide: new FormControl(true),
  });

  constructor(
    private _appMenu: AppMenuService,
    private _test: TestService,
    private _FormAdminService: FormAdminService,
    public _language: LanguageService
  ) {}

  ngAfterViewInit(): void {
    this.getAppMenu();
    this.getDataFormName();
  }

  async getAppMenu() {
    let _ = await this._test.serverHeartbit(environment.path);
    if (_) {
      let resp = await this._appMenu.request({
        action: this._appMenu.actions.getAppMenu,
        method: ApiMethods.get,
        query: this._appMenu.encodeQueryData({ isSide: false })
      });
      if (resp.succeed) {
        this.flatData = resp.data;
        this.convertDataToTreeStructure(resp.data);
      } else {
        console.log('Menu fail');
      }
    }
  }

  // Convert flat data to tree structure
  convertDataToTreeStructure(flatData: any[]): void {
    // Build tree structure
    const tree = this.buildTree(flatData);
    this.listOfMapData = tree;
    
    // Convert each tree to list for table display
    this.mapOfExpandedData = {};
    this.listOfMapData.forEach(item => {
      this.mapOfExpandedData[item.key] = this.convertTreeToList(item);
    });
  }

  buildTree(data: any[]): TreeNodeInterface[] {
    const map = new Map<number, TreeNodeInterface>();
    const tree: TreeNodeInterface[] = [];

    // First, create map of all items
    data.forEach((item) => {
      map.set(item.id, {
        ...item,
        key: item.id.toString(),
        level: 0,
        expand: false,
        children: []
      });
    });

    // Then, build the tree structure
    data.forEach((item) => {
      const node = map.get(item.id)!;
      if (item.parentId !== null && map.has(item.parentId)) {
        const parent = map.get(item.parentId)!;
        if (!parent.children) {
          parent.children = [];
        }
        parent.children.push(node);
        node.parent = parent;
      } else {
        tree.push(node);
      }
    });

    return tree;
  }

  // Check if node has children
  hasChildren(node: TreeNodeInterface): boolean {
    return !!node.children && node.children.length > 0;
  }

  // Convert tree to flat list for table display
  convertTreeToList(root: TreeNodeInterface): TreeNodeInterface[] {
    const stack: TreeNodeInterface[] = [];
    const array: TreeNodeInterface[] = [];
    const hashMap = new Set<string>();
    
    stack.push({ ...root, level: 0, expand: false });

    while (stack.length !== 0) {
      const node = stack.pop()!;
      this.visitNode(node, hashMap, array);
      if (node.children) {
        for (let i = node.children.length - 1; i >= 0; i--) {
          stack.push({ 
            ...node.children[i], 
            level: node.level! + 1, 
            expand: false, 
            parent: node 
          });
        }
      }
    }

    return array;
  }

  visitNode(node: TreeNodeInterface, hashMap: Set<string>, array: TreeNodeInterface[]): void {
    if (!hashMap.has(node.key)) {
      hashMap.add(node.key);
      array.push(node);
    }
  }

  // Collapse handler
  collapse(array: TreeNodeInterface[], data: TreeNodeInterface, $event: boolean): void {
    if (!$event) {
      if (data.children) {
        data.children.forEach(d => {
          const target = array.find(a => a.key === d.key)!;
          target.expand = false;
          this.collapse(array, target, false);
        });
      } else {
        return;
      }
    }
  }

  toggleCol4Visibility(event: any) {
    const isChecked = event.target.checked;
    this.showCol4One = !isChecked;
    this.showCol4Two = isChecked;
  }

  async getDataFormName() {
    let resp = await this._FormAdminService.request({
      action: this._FormAdminService.actions.getUdtTable,
      method: ApiMethods.get,
      query: this._FormAdminService.encodeQueryData({}),
    });
    if (resp.succeed) {
      this.listTable = resp.data;
    }
  }

  async deleteMenu(id: number) {
    let resp = await this._appMenu.request({
      action: this._appMenu.actions.deleteAppMenu,
      method: ApiMethods.delete,
      query: this._appMenu.encodeQueryData({ Id: id }),
    });
    if (resp.succeed) {
      // Remove from flat data
      this.flatData = this.flatData.filter((t) => t.id != id);
      
      // Rebuild tree structure
      this.convertDataToTreeStructure(this.flatData);
    }
  }

  openModalEdit(item: TreeNodeInterface) {
    this.isModalVisible = true;
    this.modalTitle = this.g[this._language.lang].editMenu;
    this.isEdit = true;
    
    this.myForm.patchValue({
      id: item.id,
      parentId: item.parentId,
      icon: item.icon,
      displayName: item.displayName,
      priority: item.priority,
      route: item.route,
      isSide: item.isSide,
    });
    
    setTimeout(() => {
      if (item.route?.includes('forms/')) {
        this.showCol4One = false;
        this.showCol4Two = true;
        const checkBox = document.getElementById('toggleCol4') as HTMLInputElement;
        if (checkBox) checkBox.checked = true;
      } else {
        this.showCol4One = true;
        this.showCol4Two = false;
      }
    }, 0);
  }

  async save(): Promise<void> {
    const myForm = this.myForm.value;
    
    // Process SVG icon if exists
    if (myForm.icon) {
      try {
        let parser = new DOMParser();
        let doc = parser.parseFromString(myForm.icon, 'image/svg+xml');
        let svg = doc.querySelector('svg');

        if (svg && !svg.classList.contains('svg-menu')) {
          svg.classList.add('svg-menu');
        }
        
        myForm.icon = new XMLSerializer().serializeToString(doc);
      } catch (e) {
        console.error('Error processing SVG:', e);
      }
    }
    
    let resp = await this._appMenu.request({
      action: this.isEdit ? this._appMenu.actions.editAppMenu : this._appMenu.actions.addAppMenu,
      method: this.isEdit ? ApiMethods.put : ApiMethods.post,
      body: myForm,
    });
    
    if (resp.succeed) {
      // Update flat data
      if (this.isEdit) {
        this.flatData = this.flatData.filter((t) => t.id != myForm.id);
      }
      this.flatData.push(resp.data);
      
      // Rebuild tree structure
      this.convertDataToTreeStructure(this.flatData);
      
      this.isModalVisible = false;
      this.myForm.reset({
        id: 0,
        parentId: null,
        isSide: true
      });
    }
  }

  showModal(): void {
    this.isModalVisible = true;
    this.isEdit = false;
    this.modalTitle = this.g[this._language.lang].addMenu;
    this.myForm.reset({
      id: 0,
      parentId: null,
      icon: '',
      displayName: '',
      priority: 0,
      route: '',
      isSide: true
    });
    
    // Reset toggle state
    this.showCol4One = true;
    this.showCol4Two = false;
    const checkBox = document.getElementById('toggleCol4') as HTMLInputElement;
    if (checkBox) checkBox.checked = false;
  }

  close(): void {
    this.isModalVisible = false;
    this.myForm.reset({
      id: 0,
      parentId: null,
      isSide: true
    });
  }
}