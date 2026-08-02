import { html } from 'htm/preact';
import { environment, globalization } from 'common-services';

export default function (element, eventBus) {
  return [
    {
      id: 'CustomButtonNode',      
      component: props => {
        let onclick = (e) => {
          console.log('CustomNode clicked --> ', e);
          eventBus.fire('CustomButtonNode.click', { element: props.element });
        };
        let node = html`<div class="bio-properties-panel-entry">
            <div class="bio-properties-panel-label">${globalization.en.documentation}Node</div>
            <button class="bio-properties-panel-input" id="CustomButtonNode" onClick=${onclick}>Node Documantion</button>
          </div>`;  
        return node;
      } 
    }
  ];
}