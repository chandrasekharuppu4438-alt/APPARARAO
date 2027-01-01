# Security Specification — AJA Real Ventures Vijayawada 360°

## 1. Data Invariants
- All `vjaLocations` documents must use valid slug/ID characters (`^[a-zA-Z0-9_\-]+$`), valid directions (`central|north|south|east|west|outer`), valid hierarchy levels, valid 6-digit Indian PIN codes (or empty string when pending), and strict timestamps (`request.time`).
- Only verified administrators (`isAdmin()`) may create, publish, approve, or delete `vjaLocations`.
- Public reads on `vjaLocations` are restricted to `active == true && verificationStatus == 'verified'`; admins may read pending/rejected records.
- `properties` listings require `request.auth.uid == ownerId`, verified email (`email_verified == true`), bounded string sizes, positive numeric `priceValue` / `areaSize`, and valid `localityId` references.
- Non-admin agents can only create listings with `status == 'pending'`, cannot escalate their own listing directly to `'active'` without admin approval, and cannot mutate `ownerId` or `createdAt`.
- `enquiries` contain PII (`name`, `phone`): anyone may create a strictly bounded enquiry with `status == 'new'`, while ONLY admins can `get`, `list`, `update`, or `delete` enquiries.
- `users/{uid}` contain PII (`email`): strictly restricted to `isOwner(uid)` or `isAdmin()`. Users cannot self-assign admin roles.
- `admins/{uid}` is locked strictly to existing admins (`isAdmin()`).

## 2. Dirty Dozen Malicious Payloads (All must return PERMISSION_DENIED)
1. **Unauthenticated Location Write**: Anonymous user attempts `setDoc('/vjaLocations/fake-loc', ...)`.
2. **Agent Publishing Unverified Location**: Non-admin authenticated agent tries to create/approve a `vjaLocations` doc.
3. **Ghost/Shadow Field on Location**: Payload includes `isSystemApproved: true` alongside required fields.
4. **Invalid PIN Code Injection**: `pinCode: "ABC123"` or `"001122"` fails regex check `^(|[1-9][0-9]{5})$`.
5. **ID Poisoning**: Document ID contains spaces, slashes, or 200+ characters.
6. **Property Owner Spoofing**: User A creates a `properties` doc with `ownerId: userB_uid`.
7. **Self-Approving Property**: Non-admin agent creates a `properties` doc with `status: 'active'` instead of `'pending'`.
8. **Immutable Field Tampering**: Agent updates `ownerId` or `createdAt` on their own listing.
9. **Enquiry Scraping (PII Leak)**: Non-admin user calls `getDocs(collection(db, 'enquiries'))`.
10. **Enquiry Status Hijack**: Unauthenticated caller submits enquiry with `status: 'closed'`.
11. **Role Escalation in User Profile**: User creates/updates `/users/{uid}` with `role: 'admin'`.
12. **Client Timestamp Forgery**: Payload submits `createdAt: Timestamp(2020-01-01)` instead of `serverTimestamp()`.
