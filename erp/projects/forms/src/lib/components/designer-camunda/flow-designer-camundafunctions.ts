import { RendererComponent } from "../renderer/renderer.component";
import { FlowDesignerCamundaComponent } from "./flow-designer-camunda.component";



export function openProcessDocumentation(component: FlowDesignerCamundaComponent) {
    let formKey = 'udt.ProcessProfileForm';
    let modal = component._modal.create({
        nzMask: true,
        nzClosable: true,
        nzCloseOnNavigation: true,
        nzMaskClosable: false,
        nzContent: RendererComponent,
        nzData: {
            child: {
                ChildEntity: formKey,
                COLUMN_NAME: 'ProcessId',
            },
            parentId: component.processId.toString(),
            flowItem: {
                formMode: 'Insert',
                Id: component.processId.toString(),
            },
        },
        nzWrapClassName: 'data-entry-modal',
        nzFooter: '   ',
    });
    modal.componentInstance.formKey = formKey;
    modal.componentInstance.constantFilters.push({
        key: `=ProcessId`,
        value: component.processId.toString(),
    });
    modal.afterClose.subscribe(() => { });
}

export function openNodeDocumentation(component: FlowDesignerCamundaComponent) {
 let formKey = 'udt.CRM_NodeDocumantion';
    let modal = component._modal.create({
        nzMask: true,
        nzClosable: true,
        nzCloseOnNavigation: true,
        nzMaskClosable: false,
        nzContent: RendererComponent,
        nzData: {
            child: {
                ChildEntity: formKey,
                COLUMN_NAME: 'ProcessId',
            },
            parentId: component.processId.toString(),
            flowItem: {
                formMode: 'Insert',
                Id: component.processId.toString(),
            },
        },
        nzWrapClassName: 'data-entry-modal',
        nzFooter: '   ',
    });
    modal.componentInstance.formKey = formKey;
    modal.componentInstance.constantFilters.push({
        key: `=ProcessId`,
        value: component.processId.toString(),
    });
    modal.afterClose.subscribe(() => { });
}