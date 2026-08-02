import { Component, inject, OnInit } from '@angular/core';
import { CategoriesService } from 'shareAdminAuthDashboard';
import { ICategories } from '../../../../models/categories.model';
import { NzTreeNode } from 'ng-zorro-antd/tree';
import { NzMessageService } from 'ng-zorro-antd/message';
import { NZ_MODAL_DATA, NzModalRef, NzModalService } from 'ng-zorro-antd/modal';
import { DomSanitizer } from '@angular/platform-browser';
import { globalization, ApiMethods, StorageService, LanguageService } from 'common-services';
import { IRoleListModel, IUserRolesModel, IGroupModel, IGroupListModel, LoginRegisterService } from 'shareAdminAuthDashboard';
import { iconKeys } from 'common-modules';

@Component({
    selector: 'categories',
    templateUrl: 'categories.component.html',
    styleUrl: 'categories.component.scss',
    standalone: false
})

export class CategoriesComponent implements OnInit {
    dataSource: IUserRolesModel[] = [];
    groupDataSource: IGroupModel[] = [];
    selectedRole: string = '';
    CategoryIdRoles: any[] = [];
    CategoryIdgroups: any[] = [];
    allRoles: IRoleListModel[] = [];
    allGroups: IGroupListModel[] = [];
    roleName: any[] = [];
    groupName: any[] = [];
    isEdit: boolean = false;

    readonly _modalRef?: NzModalRef;
    readonly nzModalData?: { fromModal: boolean };
    isRelocation: boolean = false;
    nodes: NzTreeNode[] = [];
    selectedNode?: NzTreeNode = null;
    selectedParentNode?: ICategories = null;

    categoryName: string = '';
    priority: number = 0;
    categoryIcon: string = '';
    textIsHidden: boolean = true;
    iconIsHidden: boolean = true;
    NewiconIsHidden: boolean = true;
    iconText: string = '';

    selectedIcon: string = '';
    svgContent: string | null = null;
    loading: boolean = false;
    g = globalization;
    showDelIcon: boolean = false;
    iconKeys = iconKeys;
    constructor(private _Storage: StorageService
        , private _modal: NzModalService
        , private _categories: CategoriesService
        , private _messageBox: NzMessageService
        , public _Sanetizer: DomSanitizer
        , private _Auth: LoginRegisterService
        , private nzMessageService: NzMessageService
        , public _language: LanguageService
    ) {
        try {
            this.nzModalData = inject(NZ_MODAL_DATA);
            this._modalRef = inject(NzModalRef);
        } catch (error) { }
    }
    //..............................................................
    ngOnInit() {
        this.refreshTree();
        this.getAllRoles();
        this.getAllGroups();

        if (this.nzModalData != undefined) {
            this.isRelocation = this.nzModalData.fromModal;
        }
        else {
            this.isRelocation = false;
        }
    }
    deleteIconClick(e) {
        if (e.selectedKeys?.length != 0) {
            e.icon = '';
        }
        let textAuth = document.getElementById('selectedIconVarNew');
        if (textAuth?.innerHTML) textAuth.innerHTML = '';

        textAuth = document.getElementById('selectedIconVar');
        if (textAuth?.innerHTML) textAuth.innerHTML = '';

        let text = document.getElementById(`text`) as any;
        this.iconText = '';
        text.value = '';

        this.selectedIcon = '';
    }
    async getAllRoles() {
        this.roleName.length = 0;
        this.dataSource.length = 0;

        let resp = await this._Auth.request({
            action: this._Auth.actions.getRoleListOnly,
            method: ApiMethods.get,
            //query: this._Auth.encodeQueryData({ phrase: '' })
        });
        this.allRoles = resp.data;
        for (const role of this.allRoles) {
            this.dataSource.push({
                id: role.id,
                roleName: this.allRoles.find(r => r.id == role.id)?.roleName,
                checked: false
            });
        }
    }
    async getAllGroups() {
        this.groupName.length = 0;
        this.groupDataSource.length = 0;

        let resp = await this._Auth.request({
            action: this._Auth.actions.getAllGroups,
            method: ApiMethods.get,
            //query: this._Auth.encodeQueryData({ phrase: '' })
        });
        this.allGroups = resp.data;

        for (const group of this.allGroups) {
            this.groupDataSource.push({
                id: group.id,
                name: this.allGroups.find(r => r.id == group.id)?.name,
                checked: false
            });
        }
    }
    async getCategoryRoles(CategoryId: string) {
        this.dataSource.length = 0;
        this.roleName.length = 0;
        if (this.isEdit) {
            let resp = await this._categories.request(
                {
                    action: this._categories.actions.GetCategoryRoles,
                    method: ApiMethods.get,
                    query: this._Auth.encodeQueryData({ CategoryId: CategoryId })
                });
            if (resp.succeed) {

                this.CategoryIdRoles = resp.data;

                for (const role of this.allRoles) {
                    this.dataSource.push({
                        id: role.id,
                        roleName: this.allRoles.find(r => r.id == role.id)?.roleName,
                        checked: this.CategoryIdRoles.findIndex(x => x.roleId == role.id) > -1
                    });
                }
            } else {

                for (const role of this.allRoles) {
                    this.dataSource.push({
                        id: role.id,
                        roleName: this.allRoles.find(r => r.id == role.id)?.roleName,
                        checked: false
                    });
                }
            }
            // how can i change it for show
            var roleName = this.CategoryIdRoles.filter((r) => r.roleId != null);
            this.roleName = roleName.map(r => r.roleId);
        }
        else {
            for (const role of this.allRoles) {
                this.dataSource.push({
                    id: role.id,
                    roleName: this.allRoles.find(r => r.id == role.id)?.roleName,
                    checked: false
                });
            }
        }
    }
    async getCategoryGroups(CategoryId: string) {
        this.groupDataSource.length = 0;
        this.groupName.length = 0;

        if (this.isEdit) {
            let resp = await this._categories.request(
                {
                    action: this._categories.actions.GetCategoryGroups,
                    method: ApiMethods.get,
                    query: this._Auth.encodeQueryData({ CategoryId: CategoryId })
                });

            if (resp.succeed) {
                this.CategoryIdgroups = resp.data;
                for (const group of this.allGroups) {
                    this.groupDataSource.push({
                        id: group.id,
                        name: this.allGroups.find(r => r.id == group.id)?.name,
                        checked: this.CategoryIdgroups.findIndex(x => x.roleId == group.id) > -1
                    });
                }
            } else {

                for (const group of this.allGroups) {
                    this.groupDataSource.push({
                        id: group.id,
                        name: this.allGroups.find(r => r.id == group.id)?.name,
                        checked: false
                    });
                }
            }
            // how can i change it for show
            var groupName = this.CategoryIdgroups.filter((r) => r.groupId != null);
            this.groupName = groupName.map(r => r.groupId);
        }
        else {
            for (const group of this.allGroups) {
                this.groupDataSource.push({
                    id: group.id,
                    name: this.allGroups.find(r => r.id == group.id)?.name,
                    checked: false
                });
            }
        }
    }
    async getPriority(CategoryId: string) {
        this.dataSource.length = 0;
        this.roleName.length = 0;
        if (this.isEdit) {
            let resp = await this._categories.request(
                {
                    action: this._categories.actions.getIcon,
                    method: ApiMethods.get,
                    query: this._categories.encodeQueryData({ Id: CategoryId })
                });
            if (resp.succeed) {
                this.priority = resp.data[0].priority;
            }
        }
    }
    fileUpload(e) {
        // 
        let uploadID = 'upload-';
        if (this.selectedNode != null) {
            uploadID = `upload-${this.selectedNode.key}`;
        }
        let file = document.getElementById(uploadID);
        file.click();
    }
    uploadChange(e: any, panel: any) {
        if (e.target.files?.length > 0) {
            let file = e.target.files[0];
            if (this.selectedNode != null) {
                if ((panel.usedStoragePercent * panel.maxCapacity / 100) + file.size > panel.maxCapacity) {

                    return;
                }
            }
            const blob = new Blob([file], { type: 'image/png' }); // Replace with your Blob data  
            this.blobToBase64(blob)
                .then(base64String => {
                    //console.log("Base64 String:", base64String);  
                    // You can also create an image element and set the src to the base64 string  
                    const img = new Image();
                    img.src = base64String as string;
                    //document.body.appendChild(img); // Append the image to the body  
                    this.iconText = img.outerHTML
                    // 
                    this.selectedIcon = this.iconText;
                    //remove previous  image
                    this.iconIsHidden = true;
                })
                .catch(error => {
                    console.error(this.g[this._language.lang].errorConvertingBlobBase64, error);
                });
        }
    }
    blobToBase64(blob) {
        return new Promise((resolve, reject) => {
            const reader = new FileReader();
            reader.onloadend = () => {
                // The result is in the format of "data:[<mediatype>];base64,[<data>]"  
                const base64String = reader.result; // This will be a base64 encoded string  
                resolve(base64String);
            };
            reader.onerror = (error) => {
                reject(error);
            };
            // Read the blob as a Data URL (base64)  
            reader.readAsDataURL(blob);
        });
    }
    opentextBox() {
        this.textIsHidden = false;
        let text = document.getElementById(`text`) as any;
    }
    openfileSVGUpload(e) {
        let fileSVG = document.getElementById(`uploadSVG-${this.selectedNode.key}`);
        fileSVG.click();
    }
    uploadSVGChange(e: any, panel: any) {
        if (e.target.files?.length > 0) {
            let file = e.target.files[0];
            if ((panel.usedStoragePercent * panel.maxCapacity / 100) + file.size > panel.maxCapacity) {

                return;
            }

            this.blobToSVG(file)
                .then(SVGString => {
                    this.iconText = SVGString as string;
                    //  
                    this.selectedIcon = this.iconText;
                    //remove previous  image
                    this.iconIsHidden = true;
                })
                .catch(error => {
                    console.error(this.g[this._language.lang].errorConvertingBlobSVG, error);
                });
        }
    }
    blobToSVG(blob) {
        return new Promise((resolve, reject) => {
            const reader = new FileReader(); // Create a FileReader instance  

            // Set the onload function to return the content of the blob  
            reader.onload = function (event) {
                resolve(event.target.result); // Resolve the promise with the SVG text  
            };

            // Set the onerror function to catch any errors during reading  
            reader.onerror = function () {
                reject(new Error('Error converting Blob to SVG:')); // Reject the promise on error  
            };

            // Start reading the blob as text  
            reader.readAsText(blob);
        });
    }
    openCategoryModal() {
        this.isRelocation = true;
        let modal = this._modal.create({
            nzMask: true,
            nzClosable: true,
            nzCloseOnNavigation: true,
            nzMaskClosable: false,
            nzContent: CategoriesComponent,
            nzData: { fromModal: true },
            nzTitle: ' ',
            nzWidth: 800,
            nzWrapClassName: 'category-modal',
            nzFooter: '   '
        });
        modal.afterClose.subscribe(e => {
            if (!e) {
                this.isRelocation = false;
                return;
            }
            else {
                this.isRelocation = false;
                this.selectedParentNode = e;
            }
        });
    }
    readLanguage() {
        if ((this._Storage.read('language') == null)) {
            this._Storage.save('fa', 'language');
        }
        return this._Storage.read('language');
    }
    //..............................................................
    async newCategory() {
        if (this.categoryName.length > 0) {
            this.loading = true;
            let resp = await this._categories.request({
                action: this._categories.actions.create,
                method: ApiMethods.post,
                body: {
                    name: this.categoryName,
                    parentId: Number(this.selectedNode?.key),
                    icon: this.iconText,
                    priority: this.priority,
                    roleAccess: this.roleName.join('*'),
                    groupAccess: this.groupName.join('*'),
                }
            });
            this.loading = false;

            if (resp.succeed) {
                if (resp.message.substring(0, 3) == 'msg') {
                    this._messageBox.success(this.g[this._language.lang][resp.message]);

                } else if (resp.message.substring(0, 3) == '') {
                    this._messageBox.success(this.g[this._language.lang].SuccessMessage);
                } else { this._messageBox.success(resp.message); }
                this.refreshTree();

                let textAuth = document.getElementById('selectedIconVarNew');
                if (textAuth?.innerHTML) textAuth.innerHTML = '';

                textAuth = document.getElementById('selectedIconVar');
                if (textAuth?.innerHTML) textAuth.innerHTML = '';
                this.selectedIcon = '';
                this.roleName.values = null;
            }
            else {
                if (resp.message.substring(0, 3) == 'msg') {
                    this._messageBox.error(this.g[this._language.lang][resp.message]);
                } else if (resp.message.substring(0, 3) == '') {
                    this._messageBox.error(this.g[this._language.lang].ErrorMessage);
                } else { this._messageBox.success(resp.message); }
            }
        }
    }
    async refreshTree() {
        this.loading = true;
        let resp = await this._categories.request({
            action: this._categories.actions.GetAllWithoutIcon,
            method: ApiMethods.post
        });
        this.loading = false;
        //console.log('get all --> ', resp);     
        if (resp.succeed) {
            this.nodes = this.provideTreeData(resp.data, null, 0);
            this.categoryName = '';
            this.priority = 0;
            this.categoryIcon = '';

            /******** set dir ****/
            this.handelDir(this.readLanguage());
        }
    }
    handelDir(lang: string) {
        let el = document.getElementsByTagName("nz-tree");
        if (['fa', 'ar'].indexOf(lang) == -1) {
            el[0].classList.remove("ant-tree-rtl");
        }
        else {
            el[0].classList.add('ant-tree-rtl');
        }
    }
    provideTreeData(flatData: ICategories[], parent?: ICategories, level?: number): NzTreeNode[] {
        let nodeData = flatData.filter(d => d.parentId == parent?.id);

        let result: NzTreeNode[] = [];
        for (const data of nodeData) {
            let node = new NzTreeNode({
                key: data.id.toString(),
                title: data.name,
                icon: data.icon,
                children: this.provideTreeData(flatData, data, level + 1)
            });
            node.level = level;
            node.parentNode = new NzTreeNode({
                key: parent?.id.toString(),
                title: parent?.name,
                icon: parent?.icon
            });
            result.push(node);
        }
        return result;
    }
    selectNode(e) {//:NzFormatEmitEvent
        if (e.selectedKeys?.length == 0) {
            this.selectedNode = null;
            this.categoryName = '';
            this.priority = 0;
            this.categoryIcon = '';
            this.selectedParentNode = null;
        }
        else {
            this.iconIsHidden = false;
            this.selectedNode = e.node;
            this.categoryName = e.node.title;
            //this.priority = e.node.priority;
            this.categoryIcon = e.node.icon;
            this.iconText = this.categoryIcon;
            this.selectedParentNode = {
                id: Number(e.node.parentNode.key),
                name: e.node.parentNode.title,
                icon: e.node.parentNode.icon,
                priority: e.node.parentNode.priority,
            };
            this.isEdit = true;
            this.getCategoryRoles(e.node.key);
            this.getCategoryGroups(e.node.key);
            this.getPriority(e.node.key);
            if (this.categoryIcon != '<img src="">') {
                this.showDelIcon = true;

            } else {
                this.categoryIcon = "";
                this.showDelIcon = false;
            }

            if (this.categoryIcon.toString() != "") {
                this.showDelIcon = true;
            } else {
                this.showDelIcon = false;
            }
        }
        if (this.nzModalData?.fromModal) {
            this._modalRef.close({ id: e.node.key, name: e.node.title, icon: e.node.icon });
            return;
        }
    }
    async deleteCategory() {
        this.loading = true;
        let resp = await this._categories.request({
            action: this._categories.actions.remove,
            method: ApiMethods.post,
            body: {
                id: this.selectedNode.key
            }
        });
        this.loading = false;
        if (resp.message.substring(0, 3) == 'msg') {
            this._messageBox.success(this.g[this._language.lang][resp.message]);
        } else if (resp.message.substring(0, 3) == '') {
            this._messageBox.success(this.g[this._language.lang].SuccessMessage);
        } else { this._messageBox.success(resp.message); }
        this.refreshTree();
    }
    async updateCategory() {
        // if (this.roleName.length < 1) {
        //     this.nzMessageService.success(this.g[this._language.lang].PleaseSelectAtLeastOneRole);
        //     return;
        // }
        if (!this.textIsHidden) {
            let text = document.getElementById(`text`) as any;
            this.iconText = text.value;
        }
        this.loading = true;
        let pId = this.selectedParentNode?.id;
        if (Number.isNaN(this.selectedParentNode?.id)) { pId = null; }
        let resp = await this._categories.request({
            action: this._categories.actions.update,
            method: ApiMethods.post,
            body: {
                id: this.selectedNode.key,
                name: this.categoryName,
                parentId: pId,
                icon: this.iconText,
                priority: this.priority,
                roleAccess: this.roleName.join('*'),
                groupAccess: this.groupName.join('*'),
            }
        });
        if (resp.succeed) {
            this.loading = false;
            this.refreshTree();
            this.textIsHidden = true;
            this.iconIsHidden = true;
            this.NewiconIsHidden = true;
            let textAuth = document.getElementById('selectedIconVarNew');
            if (textAuth?.innerHTML) textAuth.innerHTML = '';
            textAuth = document.getElementById('selectedIconVar');
            if (textAuth?.innerHTML) textAuth.innerHTML = '';
            this.selectedIcon = '';
            //this.roleName.values = null;
            //this.groupName.values = null;
            this.roleName.length = 0;
            this.groupName.length = 0;
            this.dataSource.length = 0;
            this.groupDataSource.length = 0;

            this._messageBox.success(this.g[this._language.lang].NameChangeSuccessful);
        }
        else {
            if (resp.message.substring(0, 3) == 'msg') {
                console.error('get all error --> ', this.g[this._language.lang][resp.message]);
                this.nzMessageService.error(this.g[this._language.lang][resp.message]);
            } else if (resp.message.substring(0, 3) == '') {
                this.nzMessageService.error(this.g[this._language.lang].ErrorMessage);
            }
            else {
                console.error('get all error --> ', resp.message);
            }
        }
    }
    toRoot() {
        this._modalRef.close({ id: null, name: null, icon: null });
        return;
    }
}