import { List } from "ckeditor5";


export interface TabItem {
    title?: string;
    type?: string;
    key?:string;
    formNameDb?:string;
    routeData?:string
    //icon?:string;
    filter?:Array<any>;
    // add other fields as needed
}