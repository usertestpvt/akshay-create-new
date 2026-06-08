// App Configuration & State Management
const STATE = {
  activeSection: 'home-section',
  idCardMode: 'choices', // choices, login, buy
  builderMode: 'choices', // choices, user, admin
  registrarName: null,
  builderUserEmail: null,
  isAdminLoggedIn: false,
  studentPhotoBase64: null,
  customFormFields: [] // Array of custom form fields built by the user
};

// Initial Mock Data to populate the dashboard if localStorage is empty
const INITIAL_DEMO_DATA = [
  {
    id: "demo-1",
    name: "Akshay Shaji",
    class: "Class 10",
    division: "Div A",
    dob: "2010-05-15",
    admissionNo: "ADM-2026-001",
    contactNo: "9400132201",
    busPoint: "North Gate Gate #1",
    address: "Kochi, Kerala, India, PIN: 682001",
    guardianName: "Shaji K. G.",
    registrar: "System Pre-population",
    photo: "data:image/svg+xml;utf8,<svg xmlns='http://www.w3.org/2000/svg' width='100' height='120' viewBox='0 0 100 120'><rect width='100' height='120' fill='%231e293b'/><circle cx='50' cy='45' r='20' fill='%23d4af37'/><path d='M15,95 Q50,60 85,95 Z' fill='%23d4af37'/><text x='50' y='110' fill='%23fff' font-size='10' font-family='sans-serif' text-anchor='middle'>DEMO USER</text></svg>"
  },
  {
    id: "demo-2",
    name: "Rahul Verma",
    class: "Class 8",
    division: "Div B",
    dob: "2012-08-22",
    admissionNo: "ADM-2026-042",
    contactNo: "9876543210",
    busPoint: "Sector 4 Park",
    address: "MG Road, Flat 4B, Ernakulam, Kerala",
    guardianName: "Sanjay Verma",
    registrar: "System Pre-population",
    photo: "data:image/svg+xml;utf8,<svg xmlns='http://www.w3.org/2000/svg' width='100' height='120' viewBox='0 0 100 120'><rect width='100' height='120' fill='%231e293b'/><circle cx='50' cy='45' r='20' fill='%23c5a059'/><path d='M15,95 Q50,60 85,95 Z' fill='%23c5a059'/><text x='50' y='110' fill='%23fff' font-size='10' font-family='sans-serif' text-anchor='middle'>DEMO USER</text></svg>"
  }
];

// Initialize Application on Page Load
document.addEventListener("DOMContentLoaded", () => {
  // Sync datasets
  initializeLocalStorage();
  
  // Setup default navigation
  showSection('home-section');
  
  // Set default values from storage if available
  if (localStorage.getItem('akshay_current_registrar')) {
    STATE.registrarName = localStorage.getItem('akshay_current_registrar');
    setupIDCardRegistrationUI();
  }

  // Pre-load total registrations counts
  updateAdminMetrics();
});

// Setup LocalStorage arrays if not present
function initializeLocalStorage() {
  if (!localStorage.getItem('akshay_id_cards')) {
    localStorage.setItem('akshay_id_cards', JSON.stringify(INITIAL_DEMO_DATA));
  }
  if (!localStorage.getItem('akshay_custom_forms')) {
    localStorage.setItem('akshay_custom_forms', JSON.stringify([]));
  }
}

// ----------------------------------------------------
// Section Routing & Global UI
// ----------------------------------------------------
function showSection(sectionId) {
  STATE.activeSection = sectionId;
  
  // Hide all sections
  document.querySelectorAll('.section').forEach(sec => {
    sec.classList.remove('active-section');
  });

  // Display the target section
  const target = document.getElementById(sectionId);
  if (target) {
    target.classList.add('active-section');
  }

  // Update navbar links
  document.querySelectorAll('.nav-link').forEach(link => {
    link.classList.remove('active');
  });
  
  // Highlight correct link
  let linkIndex = -1;
  if (sectionId === 'home-section') linkIndex = 0;
  else if (sectionId === 'uniforms-section') linkIndex = 1;
  else if (sectionId === 'id-cards-section') linkIndex = 2;
  else if (sectionId === 'builder-section') linkIndex = 3;

  const links = document.querySelectorAll('.nav-link');
  if (linkIndex >= 0 && links[linkIndex]) {
    links[linkIndex].classList.add('active');
  }

  // Close mobile navigation on redirect
  const navLinksList = document.getElementById('nav-links');
  if (navLinksList.classList.contains('mobile-open')) {
    navLinksList.classList.remove('mobile-open');
  }

  // Reset internal choices states if returning
  if (sectionId === 'id-cards-section' && STATE.idCardMode === 'choices') {
    resetIDCardSection();
  }
  if (sectionId === 'builder-section' && STATE.builderMode === 'choices') {
    resetBuilderSection();
  }

  // Scroll to top of viewport
  window.scrollTo({ top: 0, behavior: 'smooth' });
}

function toggleMobileMenu() {
  const links = document.getElementById('nav-links');
  links.classList.toggle('mobile-open');
  if (links.classList.contains('mobile-open')) {
    links.style.display = 'flex';
    links.style.flexDirection = 'column';
    links.style.position = 'absolute';
    links.style.top = '70px';
    links.style.left = '0';
    links.style.width = '100%';
    links.style.background = 'rgba(11, 15, 25, 0.95)';
    links.style.padding = '1rem';
    links.style.borderBottom = '1px solid var(--border-color)';
  } else {
    links.style.display = '';
  }
}

function scrollToServices() {
  const target = document.getElementById('services-panel');
  if (target) {
    target.scrollIntoView({ behavior: 'smooth' });
  }
}

// ----------------------------------------------------
// Toast Utilities
// ----------------------------------------------------
function showToast(message, type = 'success') {
  const root = document.getElementById('toast-root');
  if (!root) return;

  const toast = document.createElement('div');
  toast.className = `toast toast-${type}`;
  
  let icon = 'fa-circle-check';
  if (type === 'error') icon = 'fa-triangle-exclamation';
  if (type === 'info') icon = 'fa-circle-info';

  toast.innerHTML = `
    <i class="fa-solid ${icon}"></i>
    <span>${message}</span>
  `;

  root.appendChild(toast);

  // Trigger Slideout and remove from DOM
  setTimeout(() => {
    toast.style.transform = 'translateX(120%)';
    toast.style.opacity = '0';
    toast.style.transition = 'all 0.5s ease';
    setTimeout(() => {
      toast.remove();
    }, 500);
  }, 4000);
}

// ----------------------------------------------------
// Akshay ID Cards Module
// ----------------------------------------------------
function selectIDCardPath(path) {
  document.getElementById('id-cards-choices').style.display = 'none';
  if (path === 'login') {
    STATE.idCardMode = 'login';
    document.getElementById('id-card-login-view').style.display = 'block';
    
    // Check if already authenticated
    if (STATE.registrarName) {
      document.getElementById('id-card-auth').style.display = 'none';
      document.getElementById('id-card-form').style.display = 'block';
    } else {
      document.getElementById('id-card-auth').style.display = 'block';
      document.getElementById('id-card-form').style.display = 'none';
    }
  } else if (path === 'buy') {
    STATE.idCardMode = 'buy';
    document.getElementById('id-card-buy-view').style.display = 'block';
  }
}

function resetIDCardSection() {
  STATE.idCardMode = 'choices';
  document.getElementById('id-cards-choices').style.display = 'flex';
  document.getElementById('id-card-login-view').style.display = 'none';
  document.getElementById('id-card-buy-view').style.display = 'none';
}

function loginIDCardPortal() {
  const usernameInput = document.getElementById('id-login-username');
  const passwordInput = document.getElementById('id-login-password');
  const classInput = document.getElementById('id-login-class');
  
  if (!usernameInput || !usernameInput.value.trim()) {
    showToast('Institution or Registrar Name is required!', 'error');
    return;
  }
  
  if (!classInput || !classInput.value.trim()) {
    showToast('Class / Grade is required!', 'error');
    return;
  }
  
  const pass = passwordInput ? passwordInput.value : '';
  if (pass !== 'akshay123' && pass !== 'school123') {
    showToast('Invalid Institution Password!', 'error');
    return;
  }
  
  STATE.registrarName = usernameInput.value.trim();
  STATE.registrarClass = classInput.value.trim();
  localStorage.setItem('akshay_current_registrar', STATE.registrarName);
  localStorage.setItem('akshay_current_class', STATE.registrarClass);
  setupIDCardRegistrationUI();
  showToast('Logged in successfully.', 'success');
}

function setupIDCardRegistrationUI() {
  document.getElementById('id-card-auth').style.display = 'none';
  document.getElementById('id-card-form').style.display = 'block';
  document.getElementById('registrar-label').textContent = `Registrar: ${STATE.registrarName} | Class: ${STATE.registrarClass}`;
}

function logoutIDCardPortal() {
  STATE.registrarName = null;
  STATE.registrarClass = null;
  localStorage.removeItem('akshay_current_registrar');
  localStorage.removeItem('akshay_current_class');
  document.getElementById('id-login-username').value = '';
  const passwordInput = document.getElementById('id-login-password');
  if (passwordInput) passwordInput.value = '';
  const classInput = document.getElementById('id-login-class');
  if (classInput) classInput.value = '';
  document.getElementById('id-card-auth').style.display = 'block';
  document.getElementById('id-card-form').style.display = 'none';
  resetPhotoUpload();
  clearIDCardFormFields();
}

// Picture uploading mechanics
function triggerPhotoUpload() {
  document.getElementById('id-photo-input').click();
}

function handlePhotoUpload(event) {
  const file = event.target.files[0];
  if (!file) return;

  if (file.size > 2 * 1024 * 1024) { // 2MB restriction
    showToast('Image size exceeds 2MB! Please upload a smaller photo.', 'error');
    return;
  }

  const reader = new FileReader();
  reader.onload = function(e) {
    const img = new Image();
    img.onload = function() {
      // Create a canvas for cropping to 1:1 ratio (passport size 2x2 inch)
      const canvas = document.createElement('canvas');
      const targetSize = 400; // High quality 400x400 pixels
      canvas.width = targetSize;
      canvas.height = targetSize;
      const ctx = canvas.getContext('2d');

      // Calculate centering to crop the center square of the original image
      let sourceX = 0, sourceY = 0, sourceSize = 0;
      if (img.width > img.height) {
        sourceSize = img.height;
        sourceX = (img.width - img.height) / 2;
      } else {
        sourceSize = img.width;
        sourceY = (img.height - img.width) / 2;
      }

      // Draw the cropped center portion onto our square canvas
      ctx.drawImage(img, sourceX, sourceY, sourceSize, sourceSize, 0, 0, targetSize, targetSize);
      
      const croppedBase64 = canvas.toDataURL('image/jpeg', 0.9);
      
      STATE.studentPhotoBase64 = croppedBase64;
      
      // Toggle previews
      const previewImg = document.getElementById('id-photo-preview');
      previewImg.src = croppedBase64;
      previewImg.style.width = '140px';
      previewImg.style.height = '140px'; // Force square preview
      previewImg.style.objectFit = 'cover';
      previewImg.style.display = 'block';
      
      document.getElementById('upload-status-text').style.display = 'none';
      document.getElementById('id-cards-section').querySelector('.photo-uploader').querySelector('i').style.display = 'none';
    };
    img.src = e.target.result;
  };
  reader.readAsDataURL(file);
}

function resetPhotoUpload() {
  STATE.studentPhotoBase64 = null;
  const previewImg = document.getElementById('id-photo-preview');
  previewImg.src = '#';
  previewImg.style.display = 'none';
  
  document.getElementById('upload-status-text').style.display = 'block';
  document.getElementById('id-cards-section').querySelector('.photo-uploader').querySelector('i').style.display = 'block';
  document.getElementById('id-photo-input').value = '';
}

function clearIDCardFormFields() {
  document.getElementById('student-name').value = '';
  document.getElementById('student-class').value = STATE.registrarClass || '';
  document.getElementById('student-division').value = '';
  document.getElementById('student-dob').value = '';
  document.getElementById('student-admission').value = '';
  document.getElementById('student-contact').value = '';
  document.getElementById('student-buspoint').value = '';
  document.getElementById('student-guardian').value = '';
  document.getElementById('student-address').value = '';
}

// Bulk entries submission logic: saves data and immediately clears for the next without obstructive prompts
function submitIDCardData() {
  const name = document.getElementById('student-name').value.trim();
  const sClass = document.getElementById('student-class').value.trim();
  const division = document.getElementById('student-division').value.trim();
  const dob = document.getElementById('student-dob').value;
  const admission = document.getElementById('student-admission').value.trim();
  const contact = document.getElementById('student-contact').value.trim();
  const buspoint = document.getElementById('student-buspoint').value.trim();
  const guardian = document.getElementById('student-guardian').value.trim();
  const address = document.getElementById('student-address').value.trim();

  // Field validations
  if (!STATE.studentPhotoBase64) {
    showToast('Please upload a student photograph.', 'error');
    return;
  }
  if (!name || !sClass || !division || !dob || !admission || !contact || !guardian || !address) {
    showToast('All fields marked with * are strictly required.', 'error');
    return;
  }

  // Structure Student Profile
  const student = {
    id: 'stud_' + Date.now(),
    name,
    class: sClass,
    division,
    dob,
    admissionNo: admission,
    contactNo: contact,
    busPoint: buspoint || 'N/A',
    address,
    guardianName: guardian,
    registrar: STATE.registrarName,
    photo: STATE.studentPhotoBase64
  };

  // Append data array to storage
  const database = JSON.parse(localStorage.getItem('akshay_id_cards')) || [];
  database.push(student);
  localStorage.setItem('akshay_id_cards', JSON.stringify(database));

  // Reset counts and refresh database views
  updateAdminMetrics();
  if (STATE.isAdminLoggedIn) {
    renderDashboardTable();
  }

  // Clear Form Fields IMMEDIATELY for next student entry without showing popups (bulk speed)
  clearIDCardFormFields();
  resetPhotoUpload();
  
  // Show non-obstructive visual green toast
  showToast(`Profile for ${name} registered successfully! Ready for next input.`, 'success');
}

function openBuyInquiry(itemName) {
  showModal(
    `Order Inquiry: ${itemName}`,
    `
      <div class="form-preview-area">
        <p style="font-size:0.9rem; color:var(--text-secondary);">Fill out the inquiry form below and our team will get in touch with you shortly to finalize order requirements.</p>
        <div class="form-preview-field">
          <label>Full Name</label>
          <input type="text" id="inquiry-name" class="input-control" placeholder="Contact Person">
        </div>
        <div class="form-preview-field">
          <label>Email Address</label>
          <input type="email" id="inquiry-email" class="input-control" placeholder="e.g., mail@domain.com">
        </div>
        <div class="form-preview-field">
          <label>Quantity Required</label>
          <input type="number" id="inquiry-qty" class="input-control" value="100">
        </div>
        <div class="form-preview-field">
          <label>Inquiry Message / Customizations</label>
          <textarea id="inquiry-msg" class="input-control" rows="3" placeholder="Provide school name, design preferences..."></textarea>
        </div>
      </div>
    `,
    `
      <button class="btn btn-outline" onclick="hideGlobalModal()">Cancel</button>
      <button class="btn btn-gold" onclick="submitInquiry('${itemName}')">Submit Inquiry</button>
    `
  );
}

function submitInquiry(itemName) {
  const name = document.getElementById('inquiry-name').value.trim();
  const email = document.getElementById('inquiry-email').value.trim();
  const qty = document.getElementById('inquiry-qty').value;
  
  if (!name || !email || !qty) {
    showToast('Name, Email, and Quantity are required.', 'error');
    return;
  }

  hideGlobalModal();
  showToast(`Inquiry for ${qty}x ${itemName} submitted! We will email you at ${email} shortly.`, 'success');
}


// ----------------------------------------------------
// Akshay Builder Module
// ----------------------------------------------------
function selectBuilderPath(path) {
  document.getElementById('builder-choices').style.display = 'none';
  if (path === 'user') {
    STATE.builderMode = 'user';
    document.getElementById('builder-workspace-view').style.display = 'block';
    if (STATE.builderUserEmail) {
      document.getElementById('builder-email-screen').style.display = 'none';
      document.getElementById('builder-creator').style.display = 'block';
    } else {
      document.getElementById('builder-email-screen').style.display = 'block';
      document.getElementById('builder-creator').style.display = 'none';
    }
  } else if (path === 'admin') {
    STATE.builderMode = 'admin';
    document.getElementById('admin-panel-view').style.display = 'block';
    if (STATE.isAdminLoggedIn) {
      document.getElementById('admin-login-auth').style.display = 'none';
      document.getElementById('admin-dashboard-container').style.display = 'block';
      renderDashboardTable();
    } else {
      document.getElementById('admin-login-auth').style.display = 'block';
      document.getElementById('admin-dashboard-container').style.display = 'none';
    }
  }
}

function resetBuilderSection() {
  STATE.builderMode = 'choices';
  document.getElementById('builder-choices').style.display = 'flex';
  document.getElementById('builder-workspace-view').style.display = 'none';
  document.getElementById('admin-panel-view').style.display = 'none';
}

// User Form Builder login (Email verification)
function loginBuilderPortal() {
  const emailInput = document.getElementById('builder-user-email');
  if (!emailInput || !emailInput.value.trim() || !validateEmail(emailInput.value.trim())) {
    showToast('A valid Email Address is required to continue!', 'error');
    return;
  }

  STATE.builderUserEmail = emailInput.value.trim();
  document.getElementById('builder-email-screen').style.display = 'none';
  document.getElementById('builder-creator').style.display = 'block';
  document.getElementById('builder-email-label').textContent = `Creator: ${STATE.builderUserEmail}`;
  showToast('Form Builder active.', 'success');
  renderCanvas();
}

function logoutBuilderPortal() {
  STATE.builderUserEmail = null;
  document.getElementById('builder-user-email').value = '';
  document.getElementById('builder-email-screen').style.display = 'block';
  document.getElementById('builder-creator').style.display = 'none';
  clearCanvas();
}

function validateEmail(email) {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
}

// Dynamic elements modifications
function addFormField(type) {
  const fieldId = 'field_' + Date.now() + '_' + Math.floor(Math.random() * 100);
  
  let label = 'Custom Input';
  let placeholder = 'Enter values...';
  let options = [];

  switch(type) {
    case 'text':
      label = 'Text Label';
      placeholder = 'Type text...';
      break;
    case 'number':
      label = 'Age / Quantity';
      placeholder = 'Type number...';
      break;
    case 'email':
      label = 'Email Address';
      placeholder = 'your@email.com';
      break;
    case 'textarea':
      label = 'Detailed Message';
      placeholder = 'Type details here...';
      break;
    case 'select':
      label = 'Choose Option';
      options = ['Option 1', 'Option 2', 'Option 3'];
      break;
    case 'checkbox':
      label = 'Agree to Terms';
      break;
  }

  STATE.customFormFields.push({
    id: fieldId,
    type,
    label,
    placeholder,
    options,
    required: false
  });

  renderCanvas();
  showToast(`${type.toUpperCase()} element added to canvas.`, 'info');
}

function deleteField(index) {
  STATE.customFormFields.splice(index, 1);
  renderCanvas();
}

function clearCanvas() {
  STATE.customFormFields = [];
  renderCanvas();
}

function updateFieldLabel(index, val) {
  STATE.customFormFields[index].label = val;
}

function updateFieldPlaceholder(index, val) {
  STATE.customFormFields[index].placeholder = val;
}

function updateFieldRequired(index, val) {
  STATE.customFormFields[index].required = val;
}

function updateSelectOptions(index, val) {
  STATE.customFormFields[index].options = val.split(',').map(o => o.trim()).filter(o => o !== '');
}

// Render dynamic elements to Canvas Workspace
function renderCanvas() {
  const canvas = document.getElementById('canvas-area');
  const placeholder = document.getElementById('canvas-placeholder');
  
  // Clear everything except placeholder template
  const items = canvas.querySelectorAll('.canvas-item');
  items.forEach(el => el.remove());

  if (STATE.customFormFields.length === 0) {
    placeholder.style.display = 'flex';
    return;
  }
  
  placeholder.style.display = 'none';

  STATE.customFormFields.forEach((field, index) => {
    const item = document.createElement('div');
    item.className = 'canvas-item';
    
    let inputControlsHtml = '';
    
    // Custom inputs configurations
    if (field.type === 'text' || field.type === 'number' || field.type === 'email') {
      inputControlsHtml = `
        <div class="form-group-row" style="margin-top: 0.5rem;">
          <div>
            <label style="font-size: 0.75rem;">Field Label</label>
            <input type="text" class="input-control" style="padding: 0.4rem; font-size: 0.8rem;" value="${field.label}" oninput="updateFieldLabel(${index}, this.value)">
          </div>
          <div>
            <label style="font-size: 0.75rem;">Placeholder</label>
            <input type="text" class="input-control" style="padding: 0.4rem; font-size: 0.8rem;" value="${field.placeholder}" oninput="updateFieldPlaceholder(${index}, this.value)">
          </div>
        </div>
      `;
    } else if (field.type === 'textarea') {
      inputControlsHtml = `
        <div class="form-group-row" style="margin-top: 0.5rem;">
          <div>
            <label style="font-size: 0.75rem;">Textarea Label</label>
            <input type="text" class="input-control" style="padding: 0.4rem; font-size: 0.8rem;" value="${field.label}" oninput="updateFieldLabel(${index}, this.value)">
          </div>
          <div>
            <label style="font-size: 0.75rem;">Placeholder</label>
            <input type="text" class="input-control" style="padding: 0.4rem; font-size: 0.8rem;" value="${field.placeholder}" oninput="updateFieldPlaceholder(${index}, this.value)">
          </div>
        </div>
      `;
    } else if (field.type === 'select') {
      inputControlsHtml = `
        <div class="form-group-row" style="margin-top: 0.5rem;">
          <div>
            <label style="font-size: 0.75rem;">Select Label</label>
            <input type="text" class="input-control" style="padding: 0.4rem; font-size: 0.8rem;" value="${field.label}" oninput="updateFieldLabel(${index}, this.value)">
          </div>
          <div>
            <label style="font-size: 0.75rem;">Options (comma separated)</label>
            <input type="text" class="input-control" style="padding: 0.4rem; font-size: 0.8rem;" value="${field.options.join(', ')}" oninput="updateSelectOptions(${index}, this.value)" placeholder="e.g. Red, Blue, Green">
          </div>
        </div>
      `;
    } else if (field.type === 'checkbox') {
      inputControlsHtml = `
        <div style="margin-top: 0.5rem;">
          <label style="font-size: 0.75rem;">Checkbox Agreement Text</label>
          <input type="text" class="input-control" style="padding: 0.4rem; font-size: 0.8rem;" value="${field.label}" oninput="updateFieldLabel(${index}, this.value)">
        </div>
      `;
    }

    item.innerHTML = `
      <div style="display: flex; justify-content: space-between; align-items: center;">
        <span style="font-size: 0.8rem; font-weight: bold; text-transform: uppercase; color: var(--accent-gold);"><i class="fa-solid fa-square-plus"></i> ${field.type} Field</span>
        <label style="margin-bottom:0; display: inline-flex; align-items: center; gap: 0.25rem; font-size: 0.75rem; cursor: pointer;">
          <input type="checkbox" ${field.required ? 'checked' : ''} onchange="updateFieldRequired(${index}, this.checked)"> Required
        </label>
      </div>
      
      ${inputControlsHtml}

      <div class="item-actions">
        <button class="action-icon" onclick="deleteField(${index})"><i class="fa-solid fa-trash-can"></i></button>
      </div>
    `;
    
    canvas.appendChild(item);
  });
}

// Preview form layout inside a Modal dialog
function previewCustomForm() {
  if (STATE.customFormFields.length === 0) {
    showToast('Add fields to your canvas before previewing.', 'error');
    return;
  }

  let fieldsHtml = '';
  STATE.customFormFields.forEach(field => {
    let reqStar = field.required ? '<span style="color:#ef4444;">*</span>' : '';
    let innerHtml = '';

    if (field.type === 'text') {
      innerHtml = `<input type="text" class="input-control" placeholder="${field.placeholder}" ${field.required ? 'required' : ''}>`;
    } else if (field.type === 'number') {
      innerHtml = `<input type="number" class="input-control" placeholder="${field.placeholder}" ${field.required ? 'required' : ''}>`;
    } else if (field.type === 'email') {
      innerHtml = `<input type="email" class="input-control" placeholder="${field.placeholder}" ${field.required ? 'required' : ''}>`;
    } else if (field.type === 'textarea') {
      innerHtml = `<textarea class="input-control" rows="3" placeholder="${field.placeholder}" ${field.required ? 'required' : ''}></textarea>`;
    } else if (field.type === 'select') {
      let optionsHtml = field.options.map(opt => `<option value="${opt}">${opt}</option>`).join('');
      innerHtml = `
        <select class="input-control" ${field.required ? 'required' : ''}>
          <option value="">-- Choose Option --</option>
          ${optionsHtml}
        </select>
      `;
    } else if (field.type === 'checkbox') {
      innerHtml = `
        <label style="display: flex; align-items: center; gap: 0.5rem; cursor: pointer; color: var(--text-primary);">
          <input type="checkbox" ${field.required ? 'required' : ''}> ${field.label}
        </label>
      `;
    }

    if (field.type !== 'checkbox') {
      fieldsHtml += `
        <div class="form-preview-field">
          <label>${field.label} ${reqStar}</label>
          ${innerHtml}
        </div>
      `;
    } else {
      fieldsHtml += `
        <div class="form-preview-field" style="margin-top:0.5rem;">
          ${innerHtml}
        </div>
      `;
    }
  });

  showModal(
    `Form Preview - Designed by ${STATE.builderUserEmail}`,
    `
      <form id="preview-mock-form" onsubmit="submitPreviewForm(event)" class="form-preview-area">
        ${fieldsHtml}
        <button type="submit" class="btn btn-gold" style="width: 100%; margin-top: 1rem;">Submit Form Entry</button>
      </form>
    `,
    `
      <button class="btn btn-outline" onclick="hideGlobalModal()">Close Preview</button>
      <button class="btn btn-gold" onclick="saveFormTemplate()"><i class="fa-solid fa-floppy-disk"></i> Save Form Template</button>
    `
  );
}

function submitPreviewForm(event) {
  event.preventDefault();
  showToast('Mock Form submitted successfully! (Testing only)', 'success');
}

function saveFormTemplate() {
  const savedForms = JSON.parse(localStorage.getItem('akshay_custom_forms')) || [];
  const template = {
    id: 'form_' + Date.now(),
    email: STATE.builderUserEmail,
    fields: STATE.customFormFields,
    timestamp: new Date().toISOString()
  };

  savedForms.push(template);
  localStorage.setItem('akshay_custom_forms', JSON.stringify(savedForms));
  hideGlobalModal();
  showToast('Custom form schema saved successfully to storage!', 'success');
}


// ----------------------------------------------------
// Akshay Builder - Admin Panel Dashboard
// ----------------------------------------------------
function loginAdminDashboard() {
  const emailInput = document.getElementById('admin-username');
  const passInput = document.getElementById('admin-password');

  if (!emailInput || !passInput) return;

  const email = emailInput.value.trim();
  const password = passInput.value;

  // STRICT credentials restriction
  if (email === 'akshayshaji940@gmail.com' && password === 'akshay@01322') {
    STATE.isAdminLoggedIn = true;
    document.getElementById('admin-login-auth').style.display = 'none';
    document.getElementById('admin-dashboard-container').style.display = 'block';
    
    // Render student table entries
    renderDashboardTable();
    showToast('Administrator terminal authorized.', 'success');
  } else {
    showToast('Access denied! Invalid Admin credentials.', 'error');
  }
}

function logoutAdminDashboard() {
  STATE.isAdminLoggedIn = false;
  document.getElementById('admin-username').value = '';
  document.getElementById('admin-password').value = '';
  document.getElementById('admin-login-auth').style.display = 'block';
  document.getElementById('admin-dashboard-container').style.display = 'none';
  showToast('Admin logged out successfully.', 'info');
}

function updateAdminMetrics() {
  const data = JSON.parse(localStorage.getItem('akshay_id_cards')) || [];
  const badge = document.getElementById('total-registrations-badge');
  if (badge) {
    badge.textContent = data.length;
  }
}

// Draw the grid layout rows from database
function renderDashboardTable(filterQuery = '') {
  const tbody = document.getElementById('id-data-tbody');
  if (!tbody) return;

  const data = JSON.parse(localStorage.getItem('akshay_id_cards')) || [];
  tbody.innerHTML = '';

  const filtered = data.filter(item => {
    const query = filterQuery.toLowerCase();
    return (
      item.name.toLowerCase().includes(query) ||
      item.class.toLowerCase().includes(query) ||
      item.division.toLowerCase().includes(query) ||
      item.admissionNo.toLowerCase().includes(query) ||
      item.busPoint.toLowerCase().includes(query) ||
      item.guardianName.toLowerCase().includes(query)
    );
  });

  if (filtered.length === 0) {
    tbody.innerHTML = `
      <tr>
        <td colspan="11" class="table-empty">
          <i class="fa-solid fa-folder-open"></i>
          <p>No student records found in the database.</p>
        </td>
      </tr>
    `;
    return;
  }

  filtered.forEach(item => {
    const tr = document.createElement('tr');
    tr.innerHTML = `
      <td><img src="${item.photo}" class="table-photo" alt="Photo"></td>
      <td style="font-weight: 500; color: #fff;">${item.name}</td>
      <td>${item.class}</td>
      <td>${item.division}</td>
      <td>${item.dob}</td>
      <td style="font-family: monospace;">${item.admissionNo}</td>
      <td>${item.contactNo}</td>
      <td>${item.busPoint}</td>
      <td>${item.guardianName}</td>
      <td title="${item.address}">${item.address}</td>
      <td>
        <div style="display: flex; gap: 0.5rem; justify-content: center;">
          <button class="btn btn-outline" style="padding: 0.3rem 0.6rem; font-size: 0.8rem;" onclick="viewIDCardVisual('${item.id}')" title="Preview ID Card"><i class="fa-solid fa-id-card"></i></button>
          <button class="btn btn-gold" style="padding: 0.3rem 0.6rem; font-size: 0.8rem;" onclick="editIDRecord('${item.id}')" title="Edit Profile"><i class="fa-solid fa-pen"></i></button>
          <button class="btn btn-danger" style="padding: 0.3rem 0.6rem; font-size: 0.8rem;" onclick="deleteIDRecord('${item.id}')" title="Delete Profile"><i class="fa-solid fa-trash"></i></button>
        </div>
      </td>
    `;
    tbody.appendChild(tr);
  });
}

function filterDashboardTable() {
  const query = document.getElementById('table-search').value;
  renderDashboardTable(query);
}

function deleteIDRecord(id) {
  let data = JSON.parse(localStorage.getItem('akshay_id_cards')) || [];
  const index = data.findIndex(item => item.id === id);
  if (index >= 0) {
    const name = data[index].name;
    data.splice(index, 1);
    localStorage.setItem('akshay_id_cards', JSON.stringify(data));
    showToast(`Removed student record for ${name}.`, 'info');
    renderDashboardTable();
    updateAdminMetrics();
  }
}

function editIDRecord(id) {
  const data = JSON.parse(localStorage.getItem('akshay_id_cards')) || [];
  const student = data.find(item => item.id === id);
  if (!student) return;

  showModal(
    `Edit Student: ${student.name}`,
    `
      <div class="form-preview-area">
        <input type="hidden" id="edit-id" value="${student.id}">
        <div class="form-preview-field" style="margin-bottom: 1rem;">
          <label style="display:block; margin-bottom:0.5rem; font-size:0.85rem;">Name</label>
          <input type="text" id="edit-name" class="input-control" value="${student.name}">
        </div>
        <div class="form-preview-field" style="margin-bottom: 1rem;">
          <label style="display:block; margin-bottom:0.5rem; font-size:0.85rem;">Class</label>
          <input type="text" id="edit-class" class="input-control" value="${student.class}">
        </div>
        <div class="form-preview-field" style="margin-bottom: 1rem;">
          <label style="display:block; margin-bottom:0.5rem; font-size:0.85rem;">Division</label>
          <input type="text" id="edit-division" class="input-control" value="${student.division}">
        </div>
        <div class="form-preview-field" style="margin-bottom: 1rem;">
          <label style="display:block; margin-bottom:0.5rem; font-size:0.85rem;">Contact No</label>
          <input type="text" id="edit-contact" class="input-control" value="${student.contactNo}">
        </div>
        <div class="form-preview-field">
          <label style="display:block; margin-bottom:0.5rem; font-size:0.85rem;">Bus Point</label>
          <input type="text" id="edit-bus" class="input-control" value="${student.busPoint}">
        </div>
      </div>
    `,
    `
      <button class="btn btn-outline" onclick="hideGlobalModal()">Cancel</button>
      <button class="btn btn-gold" onclick="saveEditIDRecord()"><i class="fa-solid fa-floppy-disk"></i> Save Changes</button>
    `
  );
}

function saveEditIDRecord() {
  const id = document.getElementById('edit-id').value;
  const name = document.getElementById('edit-name').value.trim();
  const sClass = document.getElementById('edit-class').value.trim();
  const division = document.getElementById('edit-division').value.trim();
  const contact = document.getElementById('edit-contact').value.trim();
  const bus = document.getElementById('edit-bus').value.trim();

  let data = JSON.parse(localStorage.getItem('akshay_id_cards')) || [];
  const index = data.findIndex(item => item.id === id);
  if (index >= 0) {
    data[index].name = name;
    data[index].class = sClass;
    data[index].division = division;
    data[index].contactNo = contact;
    data[index].busPoint = bus;
    localStorage.setItem('akshay_id_cards', JSON.stringify(data));
    hideGlobalModal();
    renderDashboardTable();
    showToast('Student details updated successfully.', 'success');
  }
}

// Generate a physical preview mockup modal of the ID card
function viewIDCardVisual(id) {
  const data = JSON.parse(localStorage.getItem('akshay_id_cards')) || [];
  const student = data.find(item => item.id === id);
  if (!student) return;

  showModal(
    `Digital ID Card Preview`,
    `
      <div class="id-card-visual" id="id-card-visual-element">
        <div class="id-card-header">
          <div class="id-card-logo-name">AKSHAY ACADEMY</div>
          <div class="id-card-subtitle">Student Identity Card</div>
        </div>
        <img src="${student.photo}" class="id-card-photo" alt="Student photo">
        <div class="id-card-name">${student.name}</div>
        
        <div class="id-card-details">
          <div class="id-card-detail-item">
            <span class="id-card-detail-label">Admission No:</span>
            <span class="id-card-detail-value">${student.admissionNo}</span>
          </div>
          <div class="id-card-detail-item">
            <span class="id-card-detail-label">Class & Div:</span>
            <span class="id-card-detail-value">${student.class} - ${student.division}</span>
          </div>
          <div class="id-card-detail-item">
            <span class="id-card-detail-label">Date of Birth:</span>
            <span class="id-card-detail-value">${student.dob}</span>
          </div>
          <div class="id-card-detail-item">
            <span class="id-card-detail-label">Bus Point:</span>
            <span class="id-card-detail-value">${student.busPoint}</span>
          </div>
          <div class="id-card-detail-item">
            <span class="id-card-detail-label">Contact:</span>
            <span class="id-card-detail-value">${student.contactNo}</span>
          </div>
          <div style="display:flex; flex-direction:column; text-align:left; margin-top:0.25rem;">
            <span class="id-card-detail-label">Address:</span>
            <span style="color:#fff; font-size:0.75rem; line-height:1.2; word-break:break-all;">${student.address}</span>
          </div>
        </div>
        
        <div class="id-card-footer">
          Stitched & Designed by AKSHAY CREATE
        </div>
      </div>
    `,
    `
      <button class="btn btn-outline" onclick="hideGlobalModal()">Close</button>
      <button class="btn btn-gold" onclick="window.print()"><i class="fa-solid fa-print"></i> Print ID Card</button>
    `
  );
}

// ----------------------------------------------------
// EXPORT MECHANISMS (CSV, PDF, multiple Excel models)
// ----------------------------------------------------
function toggleExcelDropdown() {
  const menu = document.getElementById('excel-dropdown-menu');
  menu.style.display = menu.style.display === 'none' ? 'block' : 'none';
}

// Close dropdown clicking outside
document.addEventListener('click', (e) => {
  const menu = document.getElementById('excel-dropdown-menu');
  if (!menu) return;
  if (!e.target.closest('.export-group') && menu.style.display === 'block') {
    menu.style.display = 'none';
  }
});

// Primary dataset clean for exports (hiding photo base64 strings)
function getCleanDataForExport() {
  const data = JSON.parse(localStorage.getItem('akshay_id_cards')) || [];
  return data.map(item => ({
    "Name": item.name,
    "Class": item.class,
    "Division": item.division,
    "DOB": item.dob,
    "Admission No": item.admissionNo,
    "Contact No": item.contactNo,
    "Bus Point": item.busPoint,
    "Guardian Name": item.guardianName,
    "Address": item.address,
    "Registrar": item.registrar
  }));
}

// Main download exporter for CSV/PDF
function exportData(format) {
  const data = getCleanDataForExport();
  if (data.length === 0) {
    showToast('No student records to export!', 'error');
    return;
  }

  if (format === 'csv') {
    // Standard CSV Export
    let csvContent = "data:text/csv;charset=utf-8,";
    // Columns
    const headers = Object.keys(data[0]);
    csvContent += headers.join(",") + "\n";
    
    // Rows
    data.forEach(row => {
      const line = headers.map(header => {
        let val = row[header] ? row[header].toString() : '';
        // Escape commas and quotes
        if (val.includes(',') || val.includes('"') || val.includes('\n')) {
          val = '"' + val.replace(/"/g, '""') + '"';
        }
        return val;
      });
      csvContent += line.join(",") + "\n";
    });

    const encodedUri = encodeURI(csvContent);
    const link = document.createElement("a");
    link.setAttribute("href", encodedUri);
    link.setAttribute("download", `akshay_students_export_${Date.now()}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    showToast('CSV database downloaded successfully.', 'success');
  
  } else if (format === 'pdf') {
    // Generate Landscape PDF Report
    const { jsPDF } = window.jspdf;
    const doc = new jsPDF({ orientation: 'landscape', unit: 'pt', format: 'a4' });
    
    // Header banner
    doc.setFillColor(15, 23, 42); // slate navy color
    doc.rect(0, 0, 842, 70, 'F');
    
    doc.setTextColor(212, 175, 55); // gold text
    doc.setFont("Helvetica", "bold");
    doc.setFontSize(20);
    doc.text("AKSHAY CREATE - STUDENT DATABASE REPORT", 40, 42);
    
    doc.setTextColor(255, 255, 255);
    doc.setFontSize(10);
    doc.setFont("Helvetica", "normal");
    doc.text(`Generated: ${new Date().toLocaleString()} | Registrar: akshayshaji940@gmail.com`, 500, 42);

    const headers = [["Name", "Class", "Div", "DOB", "Admission No", "Contact No", "Bus Point", "Guardian Name", "Address"]];
    const rows = data.map(item => [
      item["Name"],
      item["Class"],
      item["Division"],
      item["DOB"],
      item["Admission No"],
      item["Contact No"],
      item["Bus Point"],
      item["Guardian Name"],
      item["Address"]
    ]);

    doc.autoTable({
      startY: 90,
      head: headers,
      body: rows,
      theme: 'grid',
      headStyles: { fillColor: [19, 27, 46], textColor: [212, 175, 55], fontStyle: 'bold' },
      styles: { fontSize: 8, cellPadding: 6 },
      columnStyles: {
        8: { cellWidth: 150 } // wide address column wrap
      }
    });

    doc.save(`akshay_students_report_${Date.now()}.pdf`);
    showToast('PDF database report generated successfully.', 'success');
  }
}

// Multi-format Excel Exporter (xlsx, xls, csv-excel, xml)
function exportExcelFile(modelType) {
  // Hide dropdown menu
  document.getElementById('excel-dropdown-menu').style.display = 'none';

  const data = getCleanDataForExport();
  if (data.length === 0) {
    showToast('No student records to export!', 'error');
    return;
  }

  // Create sheetJS workbook
  const worksheet = XLSX.utils.json_to_sheet(data);
  const workbook = XLSX.utils.book_new();
  XLSX.utils.book_append_sheet(workbook, worksheet, "Students Database");

  const timestamp = Date.now();

  try {
    switch (modelType) {
      case 'xlsx':
        // Modern Excel XLSX
        XLSX.writeFile(workbook, `akshay_students_${timestamp}.xlsx`, { bookType: 'xlsx' });
        showToast('Modern Workbook (.xlsx) generated.', 'success');
        break;
      case 'xls':
        // Legacy Excel 97-2003 XLS
        XLSX.writeFile(workbook, `akshay_students_${timestamp}.xls`, { bookType: 'biff8' });
        showToast('Legacy Workbook (.xls) generated.', 'success');
        break;
      case 'csv-excel':
        // CSV formatted for Excel
        XLSX.writeFile(workbook, `akshay_students_${timestamp}.csv`, { bookType: 'csv', FS: ',' });
        showToast('CSV (Excel-friendly) generated.', 'success');
        break;
      case 'xml':
        // XML Spreadsheet 2003 format
        XLSX.writeFile(workbook, `akshay_students_${timestamp}.xml`, { bookType: 'xlml' });
        showToast('XML Spreadsheet (.xml) generated.', 'success');
        break;
      default:
        showToast('Unknown export format selected.', 'error');
    }
  } catch (err) {
    console.error("Export file generation error", err);
    showToast('Export failed during binary compilation!', 'error');
  }
}


// ----------------------------------------------------
// Global Modal Utilities
// ----------------------------------------------------
function showModal(title, bodyHtml, footerHtml) {
  const modal = document.getElementById('global-modal');
  document.getElementById('modal-title-text').textContent = title;
  document.getElementById('modal-body-content').innerHTML = bodyHtml;
  document.getElementById('modal-footer-buttons').innerHTML = footerHtml;
  modal.classList.add('open');
}

function hideGlobalModal() {
  const modal = document.getElementById('global-modal');
  modal.classList.remove('open');
}

function closeGlobalModal(event) {
  if (event.target === document.getElementById('global-modal')) {
    hideGlobalModal();
  }
}


// ----------------------------------------------------
// Floating AI Chatbot Agent ("May I Help You?")
// ----------------------------------------------------
function toggleAIChat() {
  const windowEl = document.getElementById('chat-window');
  const iconEl = document.getElementById('chat-toggle-icon');
  
  windowEl.classList.toggle('open');
  if (windowEl.classList.contains('open')) {
    iconEl.className = 'fa-solid fa-xmark';
    
    // Focus chat input
    setTimeout(() => {
      document.getElementById('chat-user-input').focus();
    }, 200);
  } else {
    iconEl.className = 'fa-solid fa-comment-dots';
  }
}

function handleChatKeyPress(event) {
  if (event.key === 'Enter') {
    sendAIChatMessage();
  }
}

function askAIChip(promptText) {
  addChatBubble('user', promptText);
  processAIResponse(promptText);
}

function sendAIChatMessage() {
  const inputEl = document.getElementById('chat-user-input');
  if (!inputEl) return;

  const text = inputEl.value.trim();
  if (!text) return;

  addChatBubble('user', text);
  inputEl.value = '';
  
  // Process Response
  processAIResponse(text);
}

function addChatBubble(sender, text) {
  const container = document.getElementById('chat-messages-container');
  if (!container) return;

  const bubble = document.createElement('div');
  bubble.className = `chat-bubble chat-bubble-${sender}`;
  bubble.textContent = text;
  
  // Remove chips container when a message is sent
  const chips = container.querySelector('.suggestion-chips');
  if (chips) {
    chips.remove();
  }

  container.appendChild(bubble);
  container.scrollTop = container.scrollHeight;
}

// Smart chatbot response matching engine
function processAIResponse(query) {
  const q = query.toLowerCase();
  let response = "";
  
  // Custom response logic
  if (q.includes('uniform') || q.includes('fabric') || q.includes('material') || q.includes('stitch')) {
    response = "Akshay Uniforms manufactures premium uniforms with double-stitched seams and non-fading breathable fabrics. Our highlights: Expert Craftsmanship, Comfort & Durability, and standard sizing ranges for schools and corporates.";
  } else if (q.includes('id card') || q.includes('bulk') || q.includes('registration') || q.includes('login id card')) {
    response = "To register Student IDs: Click 'Akshay ID Cards' -> 'Login ID Card' -> type your Institution Name. Fill out the details form, upload a photo, and click 'Save Student Profile'. The form resets instantly so you can type the next profile continuously without dialog interruption!";
  } else if (q.includes('admin') || q.includes('credential') || q.includes('password') || q.includes('username')) {
    response = "For security reasons, I cannot share the Admin portal credentials, passwords, or User IDs. Please contact the system administrator if you have lost your login details.";
  } else if (q.includes('export') || q.includes('excel') || q.includes('pdf') || q.includes('csv')) {
    response = "Admin dashboard supports exports: CSV database, Table PDF Document, and 4 Excel modes: Modern Workbook (.xlsx), Legacy Spreadsheet (.xls), CSV (Excel-optimized), and Microsoft XML Spreadsheet 2003 (.xml).";
  } else if (q.includes('builder') || q.includes('user portal') || q.includes('form') || q.includes('custom form')) {
    response = "With Akshay Builder, click 'User Portal' -> type your Email to enter the workspace. Click controls on the sidebar (text, email, dropdown, checkboxes) to add fields. You can then preview the layout or save it directly to database.";
  } else if (q.includes('hello') || q.includes('hi') || q.includes('hey')) {
    response = "Hello! I am the Akshay Support Agent. How can I help you today? You can ask about our Uniform styles, ID bulk entries, or custom Form Building.";
  } else {
    response = "I appreciate your query! Akshay Create coordinates: (1) Akshay Uniforms tailored products, (2) Akshay ID Card bulk inputs, and (3) Akshay Builder form designs. Ask me specific questions about these features!";
  }

  // Artificial typing delay simulation
  setTimeout(() => {
    addChatBubble('agent', response);
    
    // Append chips back
    const container = document.getElementById('chat-messages-container');
    const chipsWrapper = document.createElement('div');
    chipsWrapper.className = 'suggestion-chips';
    chipsWrapper.innerHTML = `
      <div class="chip" onclick="askAIChip('Tell me about Akshay Uniforms')">Uniform Features</div>
      <div class="chip" onclick="askAIChip('How does the ID Card Bulk Entry work?')">ID Card Bulk entry</div>
      <div class="chip" onclick="askAIChip('What are the Admin export models?')">Export formats</div>
      <div class="chip" onclick="askAIChip('How do I build a form in User portal?')">How to build a form</div>
    `;
    container.appendChild(chipsWrapper);
    container.scrollTop = container.scrollHeight;
  }, 600);
}
