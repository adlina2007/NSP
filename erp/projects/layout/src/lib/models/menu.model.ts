export interface AppMenuModel {
    id: number,
    displayName: string,
    entityName?: string,
    icon?: string,
    isDefault?: boolean,
    link?: string,
    parentId?: number,
    priority?: number,
    route?: string
}