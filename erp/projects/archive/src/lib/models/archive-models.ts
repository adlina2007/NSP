export interface IArchiveItemModel {
    id: number,
    categoryId: number,
    type: 'file' | 'folder' | 'none',
    title: string,
    icon: string,
    size: number,
    isZiped: boolean,
    parentId?: number,
    isDefault: boolean
}

export interface IArchiveBreadcrumbModel {
    id?: number,
    title: string
}

export interface ISaveArchiveModel {
    archiveId: number,
    url: string
}