
export enum ApiMethods {
    get = 'GET',
    post = 'POST',
    put = 'PUT',
    delete = 'DELETE',
    none = ''
}

export interface IRequestModel {
    url?: string;
    method: ApiMethods;
    action: string;
    body?: any;
    query?: string;
    respType?: string;
    contentType?: string;
}

export interface IResponseModel {
    data: any;
    exteraInformation: any;
    httpStatusCode: number;
    message: string;
    succeed: boolean;
    totalRecords: number;
    responseList: any[];
    errors?: any[];
}