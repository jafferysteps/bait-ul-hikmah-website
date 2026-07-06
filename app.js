/**
 * Bait ul Hikmah Islamic Institution
 * Dynamic Interactivity & Calculations Engine
 */

document.addEventListener('DOMContentLoaded', () => {
  // Navigation scroll effect
  const header = document.querySelector('header');
  window.addEventListener('scroll', () => {
    if (window.scrollY > 50) {
      header.classList.add('scrolled');
    } else {
      header.classList.remove('scrolled');
    }
  });

  // Course Tab Switcher
  const tabBtns = document.querySelectorAll('.tab-btn');
  const panels = document.querySelectorAll('.courses-panel');

  tabBtns.forEach(btn => {
    btn.addEventListener('click', () => {
      const tabId = btn.getAttribute('data-tab');
      
      tabBtns.forEach(b => b.classList.remove('active'));
      panels.forEach(p => p.classList.remove('active'));
      
      btn.classList.add('active');
      document.getElementById(tabId).classList.add('active');
    });
  });

  // Tuition Calculator Logic
  const feeMatrix = {
    core: {
      '2days': { name: 'Core (2 Days / Week)', price: 35, isMonthly: true },
      '3days': { name: 'Core (3 Days / Week)', price: 45, isMonthly: true },
      '4days': { name: 'Core (4 Days / Week)', price: 60, isMonthly: true },
      '5days': { name: 'Core (5 Days / Week)', price: 75, isMonthly: true }
    },
    seasonal: {
      'fixed': { name: 'Seasonal Short Course', price: 200, isMonthly: false }
    }
  };

  const studentsListContainer = document.getElementById('students-list');
  const addStudentBtn = document.getElementById('add-student-btn');
  const studentsCountEl = document.getElementById('students-count');
  
  // Invoice Elements
  const invMonthlySubtotalEl = document.getElementById('inv-monthly-subtotal');
  const invOneTimeSubtotalEl = document.getElementById('inv-onetime-subtotal');
  const invDiscountEl = document.getElementById('inv-discount');
  const invTotalEl = document.getElementById('inv-total');
  const invMsgBoxEl = document.getElementById('inv-msg-box');
  
  let studentCount = 0;

  // Add a new student row to the calculator
  function addStudentRow() {
    studentCount++;
    const rowId = `student-row-${studentCount}`;
    
    const rowHTML = `
      <div class="student-row" id="${rowId}">
        <div class="student-row-header">
          <span class="student-label">Student #${studentCount}</span>
          ${studentCount > 1 ? `<button type="button" class="remove-student-btn" data-target="${rowId}">
            <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3"><line x1="18" y1="6" x2="6" y2="18"></line><line x1="6" y1="6" x2="18" y2="18"></line></svg>
            Remove
          </button>` : ''}
        </div>
        <div class="student-inputs">
          <div class="form-group">
            <label for="program-type-${studentCount}">Program Category</label>
            <select id="program-type-${studentCount}" class="student-program-select" data-row="${studentCount}">
              <option value="core" selected>Core Academic Program</option>
              <option value="seasonal">Seasonal Short Course</option>
            </select>
          </div>
          <div class="form-group">
            <label for="schedule-option-${studentCount}">Schedule Option</label>
            <select id="schedule-option-${studentCount}" class="student-schedule-select" data-row="${studentCount}">
              <option value="2days">2 Days / Week ($35/mo)</option>
              <option value="3days">3 Days / Week ($45/mo)</option>
              <option value="4days">4 Days / Week ($60/mo)</option>
              <option value="5days">5 Days / Week ($75/mo)</option>
            </select>
          </div>
        </div>
      </div>
    `;

    studentsListContainer.insertAdjacentHTML('beforeend', rowHTML);
    
    // Attach change event listeners to new inputs
    const newProgSelect = document.getElementById(`program-type-${studentCount}`);
    const newSchedSelect = document.getElementById(`schedule-option-${studentCount}`);
    
    newProgSelect.addEventListener('change', (e) => {
      const rowNum = e.target.getAttribute('data-row');
      const targetSched = document.getElementById(`schedule-option-${rowNum}`);
      
      if (e.target.value === 'core') {
        targetSched.innerHTML = `
          <option value="2days">2 Days / Week ($35/mo)</option>
          <option value="3days">3 Days / Week ($45/mo)</option>
          <option value="4days">4 Days / Week ($60/mo)</option>
          <option value="5days">5 Days / Week ($75/mo)</option>
        `;
      } else {
        targetSched.innerHTML = `
          <option value="fixed">Fixed 2-3 Month Term ($200)</option>
        `;
      }
      calculateTuition();
    });

    newSchedSelect.addEventListener('change', calculateTuition);

    // Attach click listener to remove button if it exists
    if (studentCount > 1) {
      const removeBtn = document.querySelector(`#${rowId} .remove-student-btn`);
      removeBtn.addEventListener('click', (e) => {
        const targetId = e.currentTarget.getAttribute('data-target');
        const targetRow = document.getElementById(targetId);
        targetRow.remove();
        reorderStudentLabels();
        calculateTuition();
      });
    }

    reorderStudentLabels();
    calculateTuition();
  }

  // Renumber the labels if rows are removed
  function reorderStudentLabels() {
    const rows = studentsListContainer.querySelectorAll('.student-row');
    studentCount = rows.length;
    studentsCountEl.textContent = `${studentCount} Enrolled`;
    
    rows.forEach((row, index) => {
      const label = row.querySelector('.student-label');
      label.textContent = `Student #${index + 1}`;
      
      // Update IDs and data attributes for correct associations
      const progSelect = row.querySelector('.student-program-select');
      const schedSelect = row.querySelector('.student-schedule-select');
      
      progSelect.setAttribute('id', `program-type-${index + 1}`);
      progSelect.setAttribute('data-row', index + 1);
      
      schedSelect.setAttribute('id', `schedule-option-${index + 1}`);
      schedSelect.setAttribute('data-row', index + 1);
    });
  }

  // Calculate fees, discount structure, and bonuses
  function calculateTuition() {
    const rows = studentsListContainer.querySelectorAll('.student-row');
    let monthlySubtotal = 0;
    let oneTimeSubtotal = 0;
    let itemsList = [];
    
    // Track if any student is enrolled in Primary Qa'ada or Quran Nazra
    // (In this mock calculator, let's assume core 2-5 days represents potential Qa'ada/Nazra courses)
    let qualifiesForVerticalIntegration = false;

    rows.forEach((row, index) => {
      const rowNum = index + 1;
      const program = document.getElementById(`program-type-${rowNum}`).value;
      const schedule = document.getElementById(`schedule-option-${rowNum}`).value;
      
      const rateInfo = feeMatrix[program][schedule];
      if (rateInfo) {
        if (rateInfo.isMonthly) {
          monthlySubtotal += rateInfo.price;
          // Core academic courses (Qa'ada / Nazra) trigger the integration bundle bonus
          qualifiesForVerticalIntegration = true; 
        } else {
          oneTimeSubtotal += rateInfo.price;
        }
        
        itemsList.push({
          index: index + 1,
          name: rateInfo.name,
          price: rateInfo.price,
          isMonthly: rateInfo.isMonthly
        });
      }
    });

    // 4-for-3 Family Subsidy Discount calculation:
    // For every group of 4 students, the cheapest program (either monthly or one-time) is free.
    let totalDiscount = 0;
    let discountDetails = '';
    
    if (itemsList.length >= 4) {
      // Sort items by price ascending so we can waive the cheapest ones
      const sortedItems = [...itemsList].sort((a, b) => a.price - b.price);
      const freeItemsCount = Math.floor(itemsList.length / 4);
      
      for (let i = 0; i < freeItemsCount; i++) {
        totalDiscount += sortedItems[i].price;
      }
      
      discountDetails = `Family Subsidy (4-for-${4 - freeItemsCount} Applied)`;
    }

    // Render Invoice Breakdown
    invMonthlySubtotalEl.textContent = `$${monthlySubtotal} USD`;
    invOneTimeSubtotalEl.textContent = `$${oneTimeSubtotal} USD`;
    
    if (totalDiscount > 0) {
      invDiscountEl.textContent = `-$${totalDiscount} USD`;
      invDiscountEl.parentElement.style.display = 'flex';
      invDiscountEl.parentElement.querySelector('.label').textContent = discountDetails;
    } else {
      invDiscountEl.parentElement.style.display = 'none';
    }

    const grandTotal = (monthlySubtotal + oneTimeSubtotal) - totalDiscount;
    invTotalEl.textContent = `$${grandTotal} USD`;

    // Dynamic Bundle Notification messages
    let messageHTML = '';
    if (qualifiesForVerticalIntegration) {
      messageHTML += `
        <div style="margin-bottom: 0.5rem;">
          <strong>🎁 Core Integration Bundle:</strong>
          Since you have enrolled in a Core Academic Program, these students receive 100% complimentary access to 
          <em>Basic Diniyat & Imaniayath</em>, <em>Tajweed & Tarteel</em>, and <em>Seerat-e-Nabwi</em> modules!
        </div>
      `;
    }
    
    if (itemsList.length >= 4) {
      messageHTML += `
        <div>
          <strong>🎉 Household Discount:</strong>
          Your enrollment qualify for the 4-for-3 Family Subsidy. We have waived the tuition for your cheapest selected program ($${totalDiscount} value).
        </div>
      `;
    }

    if (messageHTML === '') {
      invMsgBoxEl.innerHTML = `
        <strong>💡 Value Tip:</strong>
        Enroll 4 or more students from a single household to activate the <strong>4-for-3 tuition waiver</strong>!
      `;
    } else {
      invMsgBoxEl.innerHTML = messageHTML;
    }
  }

  // Initialize first row
  addStudentRow();
  
  // Add student action click listener
  addStudentBtn.addEventListener('click', () => {
    if (studentCount < 10) {
      addStudentRow();
    } else {
      alert("A maximum of 10 students can be calculated at one time.");
    }
  });

  // Admissions Intake Form Submission
  const admissionForm = document.getElementById('admission-form');
  const modalOverlay = document.getElementById('modal-overlay');
  const closeModalBtn = document.getElementById('close-modal-btn');
  const userTimezoneInput = document.getElementById('user-timezone');

  // Auto-detect and set client timezone
  try {
    const tz = Intl.DateTimeFormat().resolvedOptions().timeZone;
    if (tz && userTimezoneInput) {
      userTimezoneInput.value = tz;
    }
  } catch (e) {
    console.log("Could not auto-detect timezone: ", e);
  }

  if (admissionForm) {
    admissionForm.addEventListener('submit', (e) => {
      e.preventDefault();
      
      const fullName = document.getElementById('student-name').value;
      const course = document.getElementById('student-course').value;
      const timeSlots = document.getElementById('student-slots').value;
      const timeZone = document.getElementById('user-timezone').value;
      const email = document.getElementById('student-email').value;
      const contact = document.getElementById('student-contact').value;
      const notes = document.getElementById('student-notes').value;

      // Format professional WhatsApp message details
      const wpMessage = 
`🕌 *Bait ul Hikmah Admission Inquiry* 🕌

*Student Details:*
• *Full Name:* ${fullName}
• *Email Address:* ${email}
• *Contact Number:* ${contact}

*Academic Preferences:*
• *Selected Track:* ${course}
• *Preferred Time Slots:* ${timeSlots}
• *Time Zone:* ${timeZone}

*Additional Notes:*
${notes ? notes : 'None'}`;

      // Encode URL properly for WhatsApp API
      const encodedMsg = encodeURIComponent(wpMessage);
      const whatsappURL = `https://wa.me/923238558754?text=${encodedMsg}`;

      // Open WhatsApp link in new tab
      window.open(whatsappURL, '_blank');

      // Trigger visual success modal dialogue
      modalOverlay.classList.add('active');
    });
  }

  if (closeModalBtn) {
    closeModalBtn.addEventListener('click', () => {
      modalOverlay.classList.remove('active');
      if (admissionForm) admissionForm.reset();
    });
  }
});
