import { Component, OnInit, inject } from '@angular/core';
import { NzMessageService } from 'ng-zorro-antd/message';
import { NzModalRef, NZ_MODAL_DATA } from 'ng-zorro-antd/modal';
import { IClaimModel, IRoleClaimModel, IRoleListModel } from 'shareAdminAuthDashboard';
import { LoginRegisterService } from 'shareAdminAuthDashboard';
import { ApiMethods, LanguageService } from 'common-services';
import { globalization } from 'common-services';

@Component({
    selector: 'role-claims-System',
    templateUrl: 'role-claims-System.component.html',
    styleUrls: ['role-claims-System.component.scss'],
    standalone: false
})

export class RoleClaimsSystemComponent implements OnInit {
    readonly #modal = inject(NzModalRef);
    readonly nzModalData: { role: IRoleListModel } = inject(NZ_MODAL_DATA);
    allClaims: IClaimModel[] = [];
    displayClaims: IClaimModel[] = [];
    AccessFilter: string = '';
    dataSource: IRoleClaimModel[] = [];
    g = globalization;
    
    // For grouped view
    groupedClaims: Map<string, IClaimModel[]> = new Map();
    uniqueResources: string[] = [];

    // Loading states
    isLoading: boolean = false;
    isSaving: boolean = false;

    constructor(
        private nzMessageService: NzMessageService, 
        private _Auth: LoginRegisterService, 
        public _language: LanguageService
    ) {}

    ngOnInit() {
        this.getAllClaims();
    }

    /**
     * Parse claim value like "Identity.user.changePass" into components
     */
    parseClaimValue(value: string): { category: string; resource: string; action: string } {
        if (!value) return { category: '', resource: '', action: '' };
        
        const parts = value.split('.');
        if (parts.length >= 3) {
            return {
                category: parts[0],
                resource: parts[1],
                action: parts[2]
            };
        } else if (parts.length === 2) {
            return {
                category: parts[0],
                resource: parts[1],
                action: ''
            };
        }
        return { category: value, resource: '', action: '' };
    }

    /**
     * Get resource title from language file
     */
    getResourceTitle(resource: string): string {
        // First try to get from language file
        if (this.g[this._language.lang] && this.g[this._language.lang][resource]) {
            return this.g[this._language.lang][resource];
        }
        
        // Fallback to common resource names
        const resourceMap: { [key: string]: string } = {
            'user': this.g[this._language.lang]?.User || 'User',
            'group': this.g[this._language.lang]?.group || 'Group',
            'role': this.g[this._language.lang]?.role || 'Role',
           
        };
        
        return resourceMap[resource.toLowerCase()] || resource;
    }

    /**
     * Group claims by resource (user, group, role)
     */
    groupClaimsByResource(claims: IClaimModel[]): Map<string, IClaimModel[]> {
        const grouped = new Map<string, IClaimModel[]>();
        
        claims.forEach(claim => {
            const parsed = this.parseClaimValue(claim.value);
            if (parsed.resource) {
                if (!grouped.has(parsed.resource)) {
                    grouped.set(parsed.resource, []);
                }
                grouped.get(parsed.resource)!.push(claim);
            }
        });
        
        // Sort claims within each group by action
        grouped.forEach((value, key) => {
            grouped.set(key, value.sort((a, b) => {
                const parsedA = this.parseClaimValue(a.value);
                const parsedB = this.parseClaimValue(b.value);
                return parsedA.action.localeCompare(parsedB.action);
            }));
        });
        
        return grouped;
    }

    /**
     * Get unique resources from claims
     */
    getUniqueResources(claims: IClaimModel[]): string[] {
        const resources = new Set<string>();
        claims.forEach(claim => {
            const parsed = this.parseClaimValue(claim.value);
            if (parsed.resource) {
                resources.add(parsed.resource);
            }
        });
        return Array.from(resources).sort();
    }

    /**
     * Update grouped data based on current display claims
     */
    updateGroupedData() {
        this.groupedClaims = this.groupClaimsByResource(this.displayClaims);
        this.uniqueResources = this.getUniqueResources(this.displayClaims);
    }

    /**
     * Filter claims based on search input
     */
    Filter() {
        if (!this.AccessFilter || this.AccessFilter.trim() === '') {
            this.displayClaims = [...this.allClaims];
        } else {
            const filter = this.AccessFilter.toLowerCase();
            this.displayClaims = this.allClaims.filter(claim => 
                claim.title.toLowerCase().includes(filter) ||
                claim.value.toLowerCase().includes(filter) ||
                this.parseClaimValue(claim.value).action.toLowerCase().includes(filter) ||
                this.parseClaimValue(claim.value).resource.toLowerCase().includes(filter)
            );
        }
        this.updateGroupedData();
        
  
    }

    /**
     * Get all claims from API
     */
    async getAllClaims() {
        this.isLoading = true;
        try {
            let resp = await this._Auth.request({
                action: this._Auth.actions.getAllClaims,
                method: ApiMethods.get
            });
            this.allClaims = resp.data.filter((c: IClaimModel) => c.type == 'sys');
            this.displayClaims = [...this.allClaims];
            await this.getRoleClaims();
            this.updateGroupedData();
        } catch (error) {
            console.error('Error fetching claims:', error);
           
        } finally {
            this.isLoading = false;
        }
    }

    /**
     * Get role claims from API
     */
    async getRoleClaims() {
        try {
            let resp = await this._Auth.request({
                action: this._Auth.actions.getRoleClaims,
                method: ApiMethods.get,
                query: this._Auth.encodeQueryData({ roleId: this.nzModalData.role.id })
            });
            this.dataSource = resp.data;

            for (const item of this.allClaims) {
                item.checked = this.getDatasourceChecked(item.type, item.value);
            }
        } catch (error) {
            console.error('Error fetching role claims:', error);
        }
    }

    /**
     * Check if claim is selected in data source
     */
    getDatasourceChecked(type: string, value: string): boolean {
        let data = this.dataSource.filter(d => d.claimType == type && d.claimValue == value);
        return data.length > 0 ? data[0].checked : false;
    }

    /**
     * Handle claim checkbox change
     */
    onClaimChange(claim: IClaimModel) {
        console.log(`Claim ${claim.title} changed to: ${claim.checked}`);
    }

    /**
     * Destroy modal
     */
    destroyModal(cancel: boolean) {
        this.#modal.destroy(cancel ? null : this.nzModalData);
    }

    /**
     * Save claims
     */
    async save() {
        this.isSaving = true;
        try {
            let newClaims = this.allClaims.filter(c => c.checked == true);
            
            let resp = await this._Auth.request({
                action: this._Auth.actions.addRoleClaims,
                method: ApiMethods.post,
                body: {
                    roleId: this.nzModalData.role.id,
                    claims: newClaims,
                    claimType: 'sys'
                }
            });
            
            if (resp.message && resp.message.substring(0, 3) == 'msg') {
                this.nzMessageService.success(this.g[this._language.lang]?.[resp.message] || resp.message);
            } else if (resp.message) {
                this.nzMessageService.success(resp.message);
            }
            
       
        } catch (error) {
            console.error('Error saving claims:', error);
            
        } finally {
            this.isSaving = false;
        }
    }
}