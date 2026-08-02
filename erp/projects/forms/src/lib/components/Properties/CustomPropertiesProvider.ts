import { is } from 'bpmn-js/lib/util/ModelUtil';
import apiProps from './ApiProps';
import documentationProps from './DocumentationProps';
import documentationPropsNode from './DocumentationPropsNode';
import { environment } from 'common-services';

interface PropertiesGroup {
  id: string;
  label: string;
  entries: unknown[];
}

interface PropertiesPanel {
  registerProvider: (priority: number, provider: unknown) => void;
}

interface EventBus {
  fire: (event: string, payload?: { elements?: unknown[] }) => void;
}

interface Selection {
  get: () => unknown[];
}

type ApiItem = unknown;

interface CustomProviderContext {
  apiList: ApiItem[];
  eventBus: EventBus;
  selection: Selection;
  groupsList: any[];
  rolesList: any[];
  groupsLoaded: boolean;
  rolesLoaded: boolean;
  isLoadingGroups: boolean;
  isLoadingRoles: boolean;
  getGroups: (
    element: unknown
  ) => (groups: PropertiesGroup[]) => PropertiesGroup[];
  _createCustomGroup: (element: unknown) => PropertiesGroup;
  _createDocumentationGroup: (element: unknown, eventBus) => PropertiesGroup;
  _createDocumentationGroupNode: (element: unknown, eventBus) => PropertiesGroup;
  getData: () => void;
  fetchGroupsOnce: () => Promise<any[]>;
  fetchRolesOnce: () => Promise<any[]>;
  renderGroupSelector: (element: unknown) => void;
}

const isType: (el: unknown, type: string) => boolean = is as unknown as (
  el: unknown,
  type: string
) => boolean;

export default function CustomPropertiesProvider(
  this: CustomProviderContext,
  propertiesPanel: PropertiesPanel,
  eventBus: EventBus,
  selection: Selection
) {
  this.apiList = [];
  this.groupsList = [];
  this.rolesList = [];
  this.groupsLoaded = false;
  this.rolesLoaded = false;
  this.isLoadingGroups = false;
  this.isLoadingRoles = false;
  this.eventBus = eventBus as unknown as EventBus;
  this.selection = selection as unknown as Selection;

  this.getData();

  // Function to fetch groups once (cached)
  this.fetchGroupsOnce = async () => {
    if (this.groupsLoaded) {
      return Promise.resolve(this.groupsList);
    }
    
    if (this.isLoadingGroups) {
      return new Promise((resolve) => {
        const checkInterval = setInterval(() => {
          if (this.groupsLoaded) {
            clearInterval(checkInterval);
            resolve(this.groupsList);
          }
        }, 100);
      });
    }
    
    this.isLoadingGroups = true;
    
    const apiUrl = environment.loginPath + '/Account/Administrator/GetAllGroups';
    
    let headers = new Headers();
    headers.append('Content-Type', 'application/json');
    
    try {
      let profile = JSON.parse(window.localStorage.getItem('profile') || '{}');
      if (profile && profile.accessToken) {
        headers.append('Authorization', `Bearer ${profile.accessToken}`);
      }
    } catch(e) {
      console.error('Error reading profile:', e);
    }
    
    try {
      const response = await fetch(apiUrl, {
        method: 'GET',
        headers: headers
      });
      
      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }
      
      const data = await response.json();
      
      if (data && data.data && Array.isArray(data.data)) {
        this.groupsList = data.data;
        this.groupsLoaded = true;
        this.isLoadingGroups = false;
        return this.groupsList;
      } else {
        throw new Error('Invalid response format');
      }
    } catch (error) {
      console.error('Error fetching groups:', error);
      this.isLoadingGroups = false;
      return [];
    }
  };

  // Function to fetch roles once (cached)
  this.fetchRolesOnce = async () => {
    if (this.rolesLoaded) {
      return Promise.resolve(this.rolesList);
    }
    
    if (this.isLoadingRoles) {
      return new Promise((resolve) => {
        const checkInterval = setInterval(() => {
          if (this.rolesLoaded) {
            clearInterval(checkInterval);
            resolve(this.rolesList);
          }
        }, 100);
      });
    }
    
    this.isLoadingRoles = true;
    
    const apiUrl = environment.loginPath + '/Account/Administrator/GetRoleListOnly';
    
    let headers = new Headers();
    headers.append('Content-Type', 'application/json');
    
    try {
      let profile = JSON.parse(window.localStorage.getItem('profile') || '{}');
      if (profile && profile.accessToken) {
        headers.append('Authorization', `Bearer ${profile.accessToken}`);
      }
    } catch(e) {
      console.error('Error reading profile:', e);
    }
    
    try {
      const response = await fetch(apiUrl, {
        method: 'GET',
        headers: headers
      });
      
      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }
      
      const data = await response.json();
      
      if (data && data.data && Array.isArray(data.data)) {
        this.rolesList = data.data;
        this.rolesLoaded = true;
        this.isLoadingRoles = false;
        return this.rolesList;
      } else {
        throw new Error('Invalid response format');
      }
    } catch (error) {
      console.error('Error fetching roles:', error);
      this.isLoadingRoles = false;
      return [];
    }
  };

  // Function to trigger change event and save data
  const triggerChangeAndSave = (targetInput: any) => {
    const changeEvent = new Event('change', { bubbles: true });
    targetInput.dispatchEvent(changeEvent);
    
    const inputEvent = new Event('input', { bubbles: true });
    targetInput.dispatchEvent(inputEvent);
    
    targetInput.style.borderColor = '#10b981';
    setTimeout(() => {
      targetInput.style.borderColor = '#e5e7eb';
    }, 500);
    
    targetInput.blur();
    setTimeout(() => {
      targetInput.focus();
    }, 10);
  };

  // Render group selector UI
  this.renderGroupSelector = (element: unknown) => {
    setTimeout(async () => {
      // Prevent duplicate creation
      const existingContainer = document.getElementById('custom-group-selector');
      if (existingContainer) {
        existingContainer.remove();
      }
      
      const targetInput = document.getElementById('bio-properties-panel-candidateGroups') as any;
      if (!targetInput || !targetInput.parentNode) return;
      
      // Create main container
      const container = document.createElement('div');
      container.id = 'custom-group-selector';
      container.style.cssText = `
        margin: 8px 0 0.86rem 0;
        padding: 0.86rem;
        background: #ffffff;
        border-radius: 8px;
        border: 1px solid #e5e7eb;
        font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif;
      `;
      
      // Add loading indicator
      const loadingDiv = document.createElement('div');
      loadingDiv.id = 'loading-groups';
      loadingDiv.style.cssText = `
        padding: 8px;
        background: #f3f4f6;
        border-radius: 4px;
        font-size: 0.86rem;
        color: #6b7280;
        text-align: center;
        margin-bottom: 10px;
      `;
      loadingDiv.innerText = 'Loading data...';
      container.appendChild(loadingDiv);
      
      // ========== FIRST CHECKBOX: Group Role ==========
      const firstCheckboxContainer = document.createElement('div');
      firstCheckboxContainer.style.cssText = `
        display: flex;
        align-items: center;
        gap: 8px;
        margin-bottom: 0.86rem;
      `;
      
      const groupRoleCheckbox = document.createElement('input');
      groupRoleCheckbox.type = 'checkbox';
      groupRoleCheckbox.id = 'group-role-checkbox';
      groupRoleCheckbox.checked = true;
      groupRoleCheckbox.style.cssText = `
        width: 1.15rem;
        height: 1.15rem;
        cursor: pointer;
      `;
      
      const groupRoleLabel = document.createElement('label');
      groupRoleLabel.htmlFor = 'group-role-checkbox';
      groupRoleLabel.innerText = 'Select Group ';
      groupRoleLabel.style.cssText = `
        font-size: 13px;
        font-weight: 600;
        color: #1f2937;
        cursor: pointer;
      `;
      
      firstCheckboxContainer.appendChild(groupRoleCheckbox);
      firstCheckboxContainer.appendChild(groupRoleLabel);
      container.appendChild(firstCheckboxContainer);
      
      // Group select container
      const groupRoleContainer = document.createElement('div');
      groupRoleContainer.id = 'group-role-select';
      groupRoleContainer.style.cssText = `
        margin-top: 0.86rem;
        padding: 10px;
        background: #f9fafb;
        border-radius: 6px;
        border: 1px solid #e5e7eb;
      `;
      
      const groupSelect = document.createElement('select');
      groupSelect.id = 'group-select-dropdown';
      groupSelect.style.cssText = `
        width: 100%;
        padding: 8px 10px;
        font-size: 13px;
        border: 1px solid #d1d5db;
        border-radius: 4px;
        background: white;
        cursor: pointer;
      `;
      
      // Add default option
      const defaultOption = document.createElement('option');
      defaultOption.value = '';
      defaultOption.textContent = '-- Select a group --';
      groupSelect.appendChild(defaultOption);
      
      groupRoleContainer.appendChild(groupSelect);
      
      // Display selected groups
      const selectedGroupsDiv = document.createElement('div');
      selectedGroupsDiv.style.cssText = `
        margin-top: 8px;
        padding: 6px;
        background: #dbeafe;
        border-radius: 4px;
        font-size: 11px;
        color: #1e40af;
        min-height: 30px;
      `;
      selectedGroupsDiv.innerHTML = '<strong>Selected Groups:</strong> None';
      groupRoleContainer.appendChild(selectedGroupsDiv);
      
      container.appendChild(groupRoleContainer);
      
      // ========== SECOND CHECKBOX: Other Role ==========
      const secondCheckboxContainer = document.createElement('div');
      secondCheckboxContainer.style.cssText = `
        display: flex;
        align-items: center;
        gap: 8px;
        margin-top: 1.15rem;
        margin-bottom: 0.86rem;
      `;
      
      const otherRoleCheckbox = document.createElement('input');
      otherRoleCheckbox.type = 'checkbox';
      otherRoleCheckbox.id = 'other-role-checkbox';
      otherRoleCheckbox.checked = false;
      otherRoleCheckbox.style.cssText = `
        width: 1.15rem;
        height: 1.15rem;
        cursor: pointer;
      `;
      
      const otherRoleLabel = document.createElement('label');
      otherRoleLabel.htmlFor = 'other-role-checkbox';
      otherRoleLabel.innerText = 'Select Role';
      otherRoleLabel.style.cssText = `
        font-size: 13px;
        font-weight: 600;
        color: #1f2937;
        cursor: pointer;
      `;
      
      secondCheckboxContainer.appendChild(otherRoleCheckbox);
      secondCheckboxContainer.appendChild(otherRoleLabel);
      container.appendChild(secondCheckboxContainer);
      
      // Role select container
      const otherRoleContainer = document.createElement('div');
      otherRoleContainer.id = 'other-role-select';
      otherRoleContainer.style.cssText = `
        margin-top: 0.86rem;
        padding: 10px;
        background: #f9fafb;
        border-radius: 6px;
        border: 1px solid #e5e7eb;
        display: none;
      `;
      
      const roleSelect = document.createElement('select');
      roleSelect.id = 'role-select-dropdown';
      roleSelect.style.cssText = `
        width: 100%;
        padding: 8px 10px;
        font-size: 13px;
        border: 1px solid #d1d5db;
        border-radius: 4px;
        background: white;
        cursor: pointer;
      `;
      
      // Add default option
      const defaultOptionRole = document.createElement('option');
      defaultOptionRole.value = '';
      defaultOptionRole.textContent = '-- Select a role --';
      roleSelect.appendChild(defaultOptionRole);
      
      otherRoleContainer.appendChild(roleSelect);
      
      // Display selected roles
      const selectedRolesDiv = document.createElement('div');
      selectedRolesDiv.style.cssText = `
        margin-top: 8px;
        padding: 6px;
        background: #ede9fe;
        border-radius: 4px;
        font-size: 11px;
        color: #5b21b6;
        min-height: 30px;
      `;
      selectedRolesDiv.innerHTML = '<strong>Selected Roles:</strong> None';
      otherRoleContainer.appendChild(selectedRolesDiv);
      
      container.appendChild(otherRoleContainer);
      
      // Store selected values
      let selectedGroupsArray = [];
      let selectedRolesArray = [];
      
      // Function to update target input and trigger save
      let updateTargetInputAndSave = () => {
        const allValues = [...selectedGroupsArray, ...selectedRolesArray];
        const finalValue = allValues.join(',');
        
        targetInput.value = finalValue;
        
        triggerChangeAndSave(targetInput);
        
        if (this.eventBus && typeof this.eventBus.fire === 'function') {
          const selected = this.selection?.get()?.[0];
          if (selected) {
            this.eventBus.fire('elements.changed', { elements: [selected] });
          }
        }
      }
      
      // Function to update displays
      let updateDisplays = () => {
        // Update groups display
        if (selectedGroupsArray.length > 0) {
          const groupNames = selectedGroupsArray.map(code => {
            const group = this.groupsList.find(g => g.unifiCode === code);
            return group ? group.name : code;
          }).join(', ');
          selectedGroupsDiv.innerHTML = `<strong>Selected Groups:</strong> ${groupNames}`;
        } else {
          selectedGroupsDiv.innerHTML = '<strong>Selected Groups:</strong> None';
        }
        
        // Update roles display
        if (selectedRolesArray.length > 0) {
          const roleNames = selectedRolesArray.map(code => {
            const role = this.rolesList.find(r => r.unifiCode === code);
            return role ? role.localizedName : code;
          }).join(', ');
          selectedRolesDiv.innerHTML = `<strong>Selected Roles:</strong> ${roleNames}`;
        } else {
          selectedRolesDiv.innerHTML = '<strong>Selected Roles:</strong> None';
        }
      }
      
      // Bind updateDisplays to this context
      const boundUpdateDisplays = updateDisplays.bind(this);
      
      // Bind updateTargetInputAndSave to this context
      const boundUpdateTargetInputAndSave = updateTargetInputAndSave.bind(this);
      
      // Function to populate group select with API data
      function populateGroupSelect(groups) {
        while (groupSelect.options.length > 1) {
          groupSelect.remove(1);
        }
        
        groups.forEach(group => {
          const option = document.createElement('option');
          option.value = group.unifiCode;
          option.textContent = group.name;
          groupSelect.appendChild(option);
        });
      }
      
      // Function to populate role select with API data
      function populateRoleSelect(roles) {
        while (roleSelect.options.length > 1) {
          roleSelect.remove(1);
        }
        
        roles.forEach(role => {
          const option = document.createElement('option');
          option.value = role.unifiCode;
          option.textContent = role.localizedName;
          roleSelect.appendChild(option);
        });
      }
      
      // Load existing values from target input
      let loadExistingValues = () => {
        const currentValue = targetInput.value;
        if (currentValue) {
          const values = currentValue.split(',');
          
          values.forEach(val => {
            const trimmedVal = val.trim();
            
            const isGroup = this.groupsList.some(g => g.unifiCode === trimmedVal);
            if (isGroup && !selectedGroupsArray.includes(trimmedVal)) {
              selectedGroupsArray.push(trimmedVal);
            }
            
            const isRole = this.rolesList.some(r => r.unifiCode === trimmedVal);
            if (isRole && !selectedRolesArray.includes(trimmedVal)) {
              selectedRolesArray.push(trimmedVal);
              if (!otherRoleCheckbox.checked) {
                otherRoleCheckbox.checked = true;
                otherRoleContainer.style.display = 'block';
              }
            }
          });
          
          boundUpdateDisplays();
        }
      }
      
      // Get groups data from cache
      const groupsData = await this.fetchGroupsOnce();
      const rolesData = await this.fetchRolesOnce();
      
      let allDataLoaded = false;
      
      if (groupsData && groupsData.length > 0) {
        populateGroupSelect(groupsData);
      }
      
      if (rolesData && rolesData.length > 0) {
        populateRoleSelect(rolesData);
      }
      
      if ((groupsData && groupsData.length > 0) || (rolesData && rolesData.length > 0)) {
        loadingDiv.style.display = 'none';
        allDataLoaded = true;
      } else {
        loadingDiv.innerText = 'Failed to load data';
        loadingDiv.style.backgroundColor = '#fee2e2';
        loadingDiv.style.color = '#dc2626';
      }
      
      // Group select change event - ADD to selected groups
      groupSelect.addEventListener('change', function() {
        const selectedValue = this.value;
        if (selectedValue && selectedValue !== '') {
          if (!selectedGroupsArray.includes(selectedValue)) {
            selectedGroupsArray.push(selectedValue);
            boundUpdateDisplays();
            boundUpdateTargetInputAndSave();
          }
          this.value = '';
        }
      });
      
      // Role select change event - ADD to selected roles
      roleSelect.addEventListener('change', function() {
        const selectedValue = this.value;
        if (selectedValue && selectedValue !== '') {
          if (!selectedRolesArray.includes(selectedValue)) {
            selectedRolesArray.push(selectedValue);
            boundUpdateDisplays();
            boundUpdateTargetInputAndSave();
            
            if (!otherRoleCheckbox.checked) {
              otherRoleCheckbox.checked = true;
              otherRoleContainer.style.display = 'block';
            }
          }
          this.value = '';
        }
      });
      
      // Clear button for groups
      const clearGroupBtn = document.createElement('button');
      clearGroupBtn.innerText = 'Clear All Groups';
      clearGroupBtn.style.cssText = `
        margin-top: 8px;
        padding: 4px 10px;
        background: #ef4444;
        border: none;
        border-radius: 4px;
        color: white;
        font-size: 11px;
        cursor: pointer;
        margin-right: 8px;
      `;
      clearGroupBtn.onclick = () => {
        selectedGroupsArray = [];
        boundUpdateDisplays();
        boundUpdateTargetInputAndSave();
      };
      
      // Clear button for roles
      const clearRolesBtn = document.createElement('button');
      clearRolesBtn.innerText = 'Clear All Roles';
      clearRolesBtn.style.cssText = `
        margin-top: 8px;
        padding: 4px 10px;
        background: #ef4444;
        border: none;
        border-radius: 4px;
        color: white;
        font-size: 11px;
        cursor: pointer;
      `;
      clearRolesBtn.onclick = () => {
        selectedRolesArray = [];
        boundUpdateDisplays();
        boundUpdateTargetInputAndSave();
      };
      
      groupRoleContainer.appendChild(clearGroupBtn);
      otherRoleContainer.appendChild(clearRolesBtn);
      
      // Checkbox event listeners
      groupRoleCheckbox.addEventListener('change', () => {
        groupRoleContainer.style.display = groupRoleCheckbox.checked ? 'block' : 'none';
        if (!groupRoleCheckbox.checked) {
          selectedGroupsArray = [];
          boundUpdateDisplays();
          boundUpdateTargetInputAndSave();
        }
      });
      
      otherRoleCheckbox.addEventListener('change', () => {
        otherRoleContainer.style.display = otherRoleCheckbox.checked ? 'block' : 'none';
        if (!otherRoleCheckbox.checked) {
          selectedRolesArray = [];
          boundUpdateDisplays();
          boundUpdateTargetInputAndSave();
        }
      });
      
      // Load existing values
      const boundLoadExistingValues = loadExistingValues.bind(this);
      boundLoadExistingValues();
      
      // Insert before target input
      targetInput.parentNode.insertBefore(container, targetInput);
      
      // Style the target input
      targetInput.style.marginTop = '8px';
      targetInput.style.fontFamily = 'monospace';
      targetInput.style.fontSize = '0.86rem';
      targetInput.style.background = '#f9fafb';
      targetInput.style.padding = '6px';
      targetInput.style.borderRadius = '4px';
      targetInput.style.border = '1px solid #e5e7eb';
    }, 1000);
  };

  this.getGroups = (element: unknown) => {
    return (groups: PropertiesGroup[]) => {
      if(isType(element, 'bpmn:Process')){
        groups.push(this._createDocumentationGroup(element, eventBus));
      }
      if(!isType(element, 'bpmn:Process')){
        groups.push(this._createDocumentationGroupNode(element, eventBus));
      }
      if (isType(element, 'bpmn:ServiceTask')) {
        groups.push(this._createCustomGroup(element));
      }
      
      if (isType(element, 'bpmn:UserTask')) {
        this.renderGroupSelector(element);
      }
      
      return groups;
    };
  };

  this._createCustomGroup = (element: unknown): PropertiesGroup => {
    const magicGroup: PropertiesGroup = {
      id: 'api',
      label: 'Api properties',
      entries: apiProps(element, this.apiList),
    };

    return magicGroup;
  };

  this._createDocumentationGroup = (element: unknown): PropertiesGroup => {
    const documentationGroup: PropertiesGroup = {
      id: 'documentation',
      label: 'Custom Documentation',
      entries: documentationProps(element, eventBus),
    };

    return documentationGroup;
  };
  
  this._createDocumentationGroupNode = (element: unknown): PropertiesGroup => {
    const documentationGroup: PropertiesGroup = {
      id: 'documentationNode',
      label: 'Custom Documentation Node',
      entries: documentationPropsNode(element, eventBus),
    };

    return documentationGroup;
  };

  propertiesPanel.registerProvider(500, this);
}

CustomPropertiesProvider.$inject = ['propertiesPanel', 'eventBus', 'selection'];

CustomPropertiesProvider.prototype.getData = function (
  this: CustomProviderContext
): void {
  const url = environment.workflow + '/GetApiList';

  fetch(url)
    .then((response) => {
      if (!response.ok) {
        throw new Error('Network response was not ok');
      }
      return response.json();
    })
    .then((data: ApiItem[]) => {
      this.apiList = data;
      try {
        const selected = this.selection?.get()?.[0];
        if (
          selected &&
          this.eventBus &&
          typeof this.eventBus.fire === 'function'
        ) {
          this.eventBus.fire('elements.changed', { elements: [selected] });
        }
      } catch {}
    })
    .catch((error) => {
      console.error('Error fetching data:', error);
    });
};