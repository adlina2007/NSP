import { html } from 'htm/preact';
import { environment, globalization } from 'common-services';

export default function (element, eventBus) {
  return [
    {
      id: 'CustomButton',      
      component: props => {
        let onclick = (e) => {
          console.log('custom clicked --> ', e);
          eventBus.fire('customButton.click', { element: props.element });
        };
        let node = html`<div class="bio-properties-panel-entry">
            <div class="bio-properties-panel-label">${globalization.en.documentation}</div>
            <button class="bio-properties-panel-input" id="CustomButton" onClick=${onclick}>Process Documantion</button>
          </div>`;  
        return node;
      } 
    }
  ];
}