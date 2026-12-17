A leaver keeps access because the list of systems lives in someone's head, and that person is on holiday.

Tool 26 of the 100 zero-server micro-tools: the Offboarding Access Revocation Checklist Generator.

Give it the last working day and the systems the person could reach, from a sixteen-system catalogue: SSO, email, VPN, cloud console, source control, CI secrets, production database, CRM, chat, finance systems, HR system, password vault, badge, laptop, other SaaS, email forwarding.

It builds the checklist with the order, the owner, the deadline and the evidence to capture for each row. If the account is privileged, every critical system moves to before the last working day, while the person is still there to hand over.

It also adds the four tasks every offboarding needs and most checklists miss: revoke MFA devices and recovery codes, remove from every group and shared drive, transfer ownership of documents and queues, and confirm from the sign-in log that no attempt succeeded after the last day. Contractors get the contract-end task as well.

Every task names the evidence that proves it: the disabled account with a timestamp, the certificate revoked, the IAM user deleted, the badge returned. A checklist without evidence is a claim.

No directory connection, no account, no upload: one HTML file, offline, network off.

What it does not do: it cannot revoke anything. Deadlines are calendar arithmetic on the date you give it, the catalogue is sixteen common systems, and anything outside it is reported as unrecognised rather than guessed.

Code, tests and the full list of limits: https://github.com/zopair/zero-server-microtools

#Offboarding #IAM #AccessControl #ITOperations #ZeroServer
