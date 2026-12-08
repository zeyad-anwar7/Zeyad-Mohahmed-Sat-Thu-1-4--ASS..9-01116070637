const nameInput = document.getElementById("contactName");
const phoneInput = document.getElementById("contactPhone");
const emailInput = document.getElementById("contactEmail");
const categoryInput = document.getElementById("contactCategory");
const searchInput = document.getElementById("searchInput");

const addBtn = document.getElementById("addBtn");
const updateBtn = document.getElementById("updateBtn");
const contactsContainer = document.getElementById("contactsContainer");

let updatedIndex = null;
let contactsList = [];

if (localStorage.getItem("contactsHub") !== null) {
  contactsList = JSON.parse(localStorage.getItem("contactsHub"));
  displayContacts(contactsList);
}

const regexPatterns = {
  name: /^[A-Z a-zأ-ي]{3,20}$/,
  phone: /^01[0125][0-9]{8}$/,
  email: /^[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}$/
};

function validateInput(input, regex) {
  if (regex.test(input.value)) {
    input.classList.add("is-valid");
    input.classList.remove("is-invalid");
    return true;
  } else {
    input.classList.add("is-invalid");
    input.classList.remove("is-valid");
    return false;
  }
}

nameInput?.addEventListener("input", () => validateInput(nameInput, regexPatterns.name));
phoneInput?.addEventListener("input", () => validateInput(phoneInput, regexPatterns.phone));
emailInput?.addEventListener("input", () => validateInput(emailInput, regexPatterns.email));

function addContact() {
  const isNameValid = validateInput(nameInput, regexPatterns.name);
  const isPhoneValid = validateInput(phoneInput, regexPatterns.phone);
  const isEmailValid = validateInput(emailInput, regexPatterns.email);

  if (!isNameValid || !isPhoneValid || !isEmailValid) {
    Swal.fire({
      icon: "error",
      title: "بيانات غير صالحة!",
      text: "يرجى التأكد من كتابة الاسم والهاتف والبريد الإلكتروني بالشكل الصحيح.",
    });
    return;
  }

  const newContact = {
    name: nameInput.value.trim(),
    phone: phoneInput.value.trim(),
    email: emailInput.value.trim(),
    category: categoryInput ? categoryInput.value : "General",
    isFavorite: false,
  };

  contactsList.push(newContact);
  updateLocalStorage();
  displayContacts(contactsList);
  clearForm();

  closeBootstrapModal();

  Swal.fire({
    title: "تمت الإضافة!",
    text: "تم حفظ جهة الاتصال بنجاح.",
    icon: "success",
    timer: 1500,
    showConfirmButton: false,
  });
}

function displayContacts(list) {
  let cartona = "";

  if (list.length === 0) {
    contactsContainer.innerHTML = `
      <div class="col-12 text-center py-5 text-muted">
        <h4>لا توجد جهات اتصال حالياً</h4>
      </div>`;
    return;
  }

  for (let i = 0; i < list.length; i++) {
    cartona += `
      <div class="col-md-6 col-lg-4 mb-3">
        <div class="card h-100 shadow-sm border-0 position-relative">
          <div class="card-body">
            <div class="d-flex justify-content-between align-items-center mb-2">
              <h5 class="card-title m-0 fw-bold">${list[i].name}</h5>
              <button class="btn btn-sm text-warning p-0 border-0" onclick="toggleFavorite(${i})">
                <i class="${list[i].isFavorite ? 'fa-solid' : 'fa-regular'} fa-star fa-lg"></i>
              </button>
            </div>
            
            <p class="card-text text-muted mb-1"><i class="fa-solid fa-phone me-2"></i>${list[i].phone}</p>
            <p class="card-text text-muted mb-3"><i class="fa-solid fa-envelope me-2"></i>${list[i].email}</p>

            <div class="d-flex justify-content-between align-items-center pt-2 border-top">
              <div>
                <a href="tel:${list[i].phone}" class="btn btn-sm btn-outline-success me-1" title="اتصال">
                  <i class="fa-solid fa-phone"></i>
                </a>
                <a href="mailto:${list[i].email}" class="btn btn-sm btn-outline-primary" title="إرسال إيميل">
                  <i class="fa-solid fa-envelope"></i>
                </a>
              </div>

              <div>
                <button class="btn btn-sm btn-outline-warning me-1" onclick="setFormForUpdate(${i})">
                  <i class="fa-solid fa-pen"></i>
                </button>
                <button class="btn btn-sm btn-outline-danger" onclick="deleteContact(${i})">
                  <i class="fa-solid fa-trash"></i>
                </button>
              </div>
            </div>

          </div>
        </div>
      </div>
    `;
  }

  contactsContainer.innerHTML = cartona;
}

function deleteContact(index) {
  Swal.fire({
    title: "هل أنت متأكد؟",
    text: "لن تمكن من استعادة جهة الاتصال بعد الحذف!",
    icon: "warning",
    showCancelButton: true,
    confirmButtonColor: "#d33",
    cancelButtonColor: "#3085d6",
    confirmButtonText: "نعم، احذف!",
    cancelButtonText: "إلغاء",
  }).then((result) => {
    if (result.isConfirmed) {
      contactsList.splice(index, 1);
      updateLocalStorage();
      displayContacts(contactsList);

      Swal.fire({
        title: "تم الحذف!",
        text: "تم حذف جهة الاتصال بنجاح.",
        icon: "success",
        timer: 1500,
        showConfirmButton: false,
      });
    }
  });
}

function setFormForUpdate(index) {
  updatedIndex = index;

  nameInput.value = contactsList[index].name;
  phoneInput.value = contactsList[index].phone;
  emailInput.value = contactsList[index].email;
  if (categoryInput) categoryInput.value = contactsList[index].category;

  addBtn.classList.add("d-none");
  updateBtn.classList.remove("d-none");

  openBootstrapModal();
}

function updateContact() {
  const isNameValid = validateInput(nameInput, regexPatterns.name);
  const isPhoneValid = validateInput(phoneInput, regexPatterns.phone);
  const isEmailValid = validateInput(emailInput, regexPatterns.email);

  if (!isNameValid || !isPhoneValid || !isEmailValid) {
    Swal.fire({
      icon: "error",
      title: "بيانات غير صالحة!",
      text: "يرجى التأكد من تعديل البيانات بشكل صحيح.",
    });
    return;
  }

  contactsList[updatedIndex].name = nameInput.value.trim();
  contactsList[updatedIndex].phone = phoneInput.value.trim();
  contactsList[updatedIndex].email = emailInput.value.trim();
  if (categoryInput) contactsList[updatedIndex].category = categoryInput.value;

  updateLocalStorage();
  displayContacts(contactsList);
  clearForm();

  addBtn.classList.remove("d-none");
  updateBtn.classList.add("d-none");

  closeBootstrapModal();

  Swal.fire({
    title: "تم التعديل!",
    text: "تم تحديث بيانات جهة الاتصال بنجاح.",
    icon: "success",
    timer: 1500,
    showConfirmButton: false,
  });
}

function toggleFavorite(index) {
  contactsList[index].isFavorite = !contactsList[index].isFavorite;
  updateLocalStorage();
  displayContacts(contactsList);
}

function searchContact() {
  const term = searchInput.value.toLowerCase().trim();
  const filteredList = contactsList.filter((contact) => {
    return (
      contact.name.toLowerCase().includes(term) ||
      contact.phone.includes(term) ||
      contact.email.toLowerCase().includes(term)
    );
  });

  displayContacts(filteredList);
}

searchInput?.addEventListener("input", searchContact);

function updateLocalStorage() {
  localStorage.setItem("contactsHub", JSON.stringify(contactsList));
}

function clearForm() {
  nameInput.value = "";
  phoneInput.value = "";
  emailInput.value = "";

  [nameInput, phoneInput, emailInput].forEach((input) => {
    if (input) {
      input.classList.remove("is-valid", "is-invalid");
    }
  });
}

function closeBootstrapModal() {
  const modalElement = document.getElementById("contactModal");
  if (modalElement && typeof bootstrap !== "undefined") {
    const modalInstance = bootstrap.Modal.getInstance(modalElement) || new bootstrap.Modal(modalElement);
    modalInstance.hide();
  }
}

function openBootstrapModal() {
  const modalElement = document.getElementById("contactModal");
  if (modalElement && typeof bootstrap !== "undefined") {
    const modalInstance = bootstrap.Modal.getInstance(modalElement) || new bootstrap.Modal(modalElement);
    modalInstance.show();
  }
}