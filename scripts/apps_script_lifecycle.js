function processLifecycle() {
  const sheet = SpreadsheetApp.getActiveSpreadsheet().getActiveSheet();
  const rows = sheet.getDataRange().getValues();

  for (let i = 1; i < rows.length; i++) {
    const [firstName, lastName, email, orgUnit, groupEmail, status, currentLog] = rows[i];
    if (!email || currentLog === 'DONE: ' + status) continue;

    try {
      if (status === 'Active') {
        AdminDirectory.Users.insert({
          primaryEmail: email,
          name: { givenName: firstName, familyName: lastName },
          password: Math.random().toString(36).slice(-12) + 'A1!',
          changePasswordAtNextLogin: true,
          orgUnitPath: orgUnit
        });
        AdminDirectory.Members.insert({ email: email, role: 'MEMBER' }, groupEmail);
        sheet.getRange(i + 1, 7).setValue('DONE: Active');

      } else if (status === 'Terminated') {
        const tokens = AdminDirectory.Tokens.list(email).items || [];
        tokens.forEach(token => AdminDirectory.Tokens.remove(email, token.clientId));
        AdminDirectory.Users.update({
          suspended: true,
          orgUnitPath: '/Offboarded',
          password: Math.random().toString(36).slice(-14) + 'Z9!'
        }, email);
        sheet.getRange(i + 1, 7).setValue('DONE: Terminated');
      }
    } catch (err) {
      sheet.getRange(i + 1, 7).setValue('ERROR: ' + err.message);
    }
  }
}
