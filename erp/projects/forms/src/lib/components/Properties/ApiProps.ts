import { html } from 'htm/preact';
import { SelectEntry, isSelectEntryEdited } from '@bpmn-io/properties-panel';
import { useService } from 'bpmn-js-properties-panel';
import { environment } from 'common-services';

export default function(element, apiLsit) {
  
  return [
    {
      id: 'Api',
      element,
      component: ApiSelect,
      isEdited: isSelectEntryEdited,
      apiLsit:apiLsit
    }
  ];
}

function ApiSelect(props) {
  const { element, id,apiLsit } = props;
  const modeling = useService('modeling');
  const debounce = useService('debounceInput');

  const getValue = () => {
    return element.businessObject?.$attrs?.apiId || '';
  };

  const setValue = value => {
    return modeling.updateProperties(element, {
      apiId: value
    });
  };

  const getOptions = () => {
     return apiLsit.data.map(item => ({
    label: item.title,
    value: item.id
  }));
  };
  return html`<${SelectEntry}
    id=${id}
    element=${element}
    label=${'Api List'}
    description=${'Choose an api from the list'}
    getValue=${getValue}
    setValue=${setValue}
    getOptions=${getOptions}
    debounce=${debounce}
    
  />`;
}

