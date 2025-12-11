import contactsService from "./contacts.js";

// Selectores
const form = document.querySelector('#main-form');
const inputName = document.querySelector('#name-input');
const inputPhone = document.querySelector('#phone-input');
const formButton = document.querySelector('#main-form-btn');

const contactsList = document.querySelector('#contacts-list');
const contactItemTemplate = document.querySelector('#template-contact-item');

const NAME_REGEX = /^[A-Z][a-z]*[ ][A-Z][a-z]{3,}[ ]{0,1}$/;
const PHONE_REGEX = /^[0](414|424|416|426|422|412|212)[0-9]{7}$/;

let isValidName = false;
let isValidPhone = false;

const handleStateInput = (input, isValid) => {
  const helperText = input.nextElementSibling;
  if (!input.value) {
    input.classList.remove('input-invalid');
    input.classList.remove('input-valid');
    helperText.classList.remove('show-helper-text');
  } else if (isValid) {
    input.classList.add('input-valid');
    input.classList.remove('input-invalid');
    helperText.classList.remove('show-helper-text');
  } else {
    input.classList.add('input-invalid');
    input.classList.remove('input-valid');
    helperText.classList.add('show-helper-text');
  }
};

const handleFormBtnState = () => {
  formButton.disabled = !(isValidName && isValidPhone);
};

const renderContacts = (contacts) => {
  contactsList.innerHTML = '';
  contacts.forEach(contact => {
    const li = contactItemTemplate.content.cloneNode(true).children[0];
    li.id = contact.id;

    const liNameInput = li.children[0].children[0];
    const liPhoneInput = li.children[0].children[1];

    liNameInput.value = contact.name;
    liPhoneInput.value = contact.phone;

    contactsList.append(li);
  });
};

inputName.addEventListener('input', e => {
  isValidName = NAME_REGEX.test(inputName.value);
  handleStateInput(inputName, isValidName);
  handleFormBtnState();
});

inputPhone.addEventListener('input', e => {
  isValidPhone = PHONE_REGEX.test(inputPhone.value);
  handleStateInput(inputPhone, isValidPhone);
  handleFormBtnState();
});

form.addEventListener('submit', e => {
  e.preventDefault();
  if (!isValidName || !isValidPhone) return;

  contactsService.addContact({ name: inputName.value, phone: inputPhone.value });
  contactsService.saveContactsInBrowser();

  const contacts = contactsService.getContacts();
  renderContacts(contacts);
});

// EDITAR
contactsList.addEventListener('click', e => {
  const deleteBtn = e.target.closest('.delete-btn');
  const editBtn = e.target.closest('.edit-btn');

  if (deleteBtn) {
    const li = deleteBtn.parentElement.parentElement;
    contactsService.deleteContact(li.id);
    contactsService.saveContactsInBrowser();
    li.remove();
  }

  if (editBtn) {
    const li = editBtn.parentElement.parentElement;
    const liNameInput = li.children[0].children[0];
    const liPhoneInput = li.children[0].children[1];
    const isEditing = li.dataset.editing === 'true';
    const liTemplate = contactItemTemplate.content.cloneNode(true).children[0];
    const templateEditIcon = liTemplate.children[1].children[0].innerHTML;

    if (isEditing) {
      console.log('Intentando guardar cambios.');

      const isNameValid = NAME_REGEX.test(liNameInput.value);
      const isPhoneValid = PHONE_REGEX.test(liPhoneInput.value);

      //  BL
      if (!isNameValid || !isPhoneValid) {
        alert("Datos invalidos.");
        return;
      }

      
      liNameInput.setAttribute('readonly', '');
      liPhoneInput.setAttribute('readonly', '');
      li.dataset.editing = false;

      contactsService.updateContact(li.id, { 
        name: liNameInput.value, 
        phone: liPhoneInput.value 
      });
      contactsService.saveContactsInBrowser();

      liNameInput.setAttribute('value', liNameInput.value);
      liPhoneInput.setAttribute('value', liPhoneInput.value);

      liNameInput.classList.remove('contact-item-input-editing');
      liPhoneInput.classList.remove('contact-item-input-editing');

      editBtn.innerHTML = templateEditIcon;

    } else {
      console.log('Empezando a editar.');

      liNameInput.removeAttribute('readonly');
      liPhoneInput.removeAttribute('readonly');

      liNameInput.classList.add('contact-item-input-editing');
      liPhoneInput.classList.add('contact-item-input-editing');
      liNameInput.focus();

      editBtn.innerHTML = '<ion-icon name="pencil-outline"></ion-icon>';
      li.dataset.editing = true;
    }
  }
});

// VALIDACIÓN 
contactsList.addEventListener('input', e => {
  const input = e.target;

  if (input.tagName === 'INPUT' && input.classList.contains('contact-item-input-editing')) {
    
    const li = input.closest('li'); 
    const inputsDiv = li.children[0];
    const nameInput = inputsDiv.children[0];
    const phoneInput = inputsDiv.children[1];

    const isNameValid = NAME_REGEX.test(nameInput.value);
    const isPhoneValid = PHONE_REGEX.test(phoneInput.value);

    if (input === nameInput) {
      if (!nameInput.value) {
        nameInput.classList.remove('input-valid', 'input-invalid');
      } else if (isNameValid) {
        nameInput.classList.add('input-valid');
        nameInput.classList.remove('input-invalid');
      } else {
        nameInput.classList.add('input-invalid');
        nameInput.classList.remove('input-valid');
      }
    }

    if (input === phoneInput) {
      if (!phoneInput.value) {
        phoneInput.classList.remove('input-valid', 'input-invalid');
      } else if (isPhoneValid) {
        phoneInput.classList.add('input-valid');
        phoneInput.classList.remove('input-invalid');
      } else {
        phoneInput.classList.add('input-invalid');
        phoneInput.classList.remove('input-valid');
      }
    }
  }
});

window.onload = () => {
  contactsService.getContactsFromBrowser();
  const contacts = contactsService.getContacts();
  renderContacts(contacts);
};