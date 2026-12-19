export const biodata = {
  first: 'Amina', last: 'Bello', gender: 'Female', dob: '1996-04-18',
  email: 'amina.bello@example.com', phone: '+234 800 000 0000',
  address: '12 Sample Close, Ikeja, Lagos',
};

export const fields = [
  { key: 'first', label: 'First name', type: 'text' },
  { key: 'last', label: 'Last name', type: 'text' },
  { key: 'gender', label: 'Gender', type: 'select' },
  { key: 'dob', label: 'Date of birth', type: 'date' },
  { key: 'email', label: 'Email address', type: 'email' },
  { key: 'phone', label: 'Phone number', type: 'tel' },
  { key: 'address', label: 'Residential address', type: 'textarea' },
];

export const journey = ['Sign in', 'Enter biodata', 'Allow camera', 'Capture and preview', 'Save', 'View or update', 'Log out'];

export const screenCatalog = [
  ['Sign in', 'FR-01', 'Entry point. Also where users land after logout.', 'login'],
  ['Sign-in error', 'FR-01', 'Does not reveal which value was wrong.', 'loginError'],
  ['Biodata form', 'FR-05', 'Step 1 of 3. Seven typed fields.', 'form'],
  ['Form validation', 'FR-05', 'Errors sit beside the field they refer to.', 'validation'],
  ['Camera permission', 'FR-03', 'Explains why before the browser prompt.', 'permission'],
  ['Camera blocked', 'FR-03', 'Recovery steps and an upload fallback.', 'blocked'],
  ['Live capture', 'FR-04', 'Face outline guides framing.', 'camera'],
  ['Preview photo', 'FR-04', 'Retake as often as needed.', 'preview'],
  ['Review and save', 'FR-06', 'Last check before the first save.', 'review'],
  ['Profile view', 'FR-06', 'Default screen once a record exists.', 'profile'],
  ['Edit profile', 'FR-06', 'Update any field or the photo.', 'edit'],
  ['Log out', 'FR-02', 'Confirmation, then back to sign in.', 'logout'],
];
