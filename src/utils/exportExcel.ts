import * as XLSX from 'xlsx';
import type { EmployeeRecord } from '../data/promotionCommissionPolicy';
import type { PortalDataset } from '../lib/portalService';

function employeeToRow(emp: EmployeeRecord) {
  return {
    'Employee ID': emp.employeeId,
    'Full Name': emp.name,
    Username: emp.username || '',
    Email: emp.email,
    'Email Verified': emp.emailVerified ? 'Yes' : 'No',
    Phone: emp.phone || '',
    Address: emp.address || '',
    City: emp.city || '',
    State: emp.state || '',
    'PIN Code': emp.pinCode || '',
    Country: emp.country || '',
    Designation: emp.designation,
    Status: emp.status,
    'Own Sponsor Referral Code': emp.ownReferralCode || '',
    'Sponsor / Manager ID': emp.reportingManagerId || '',
    'Reporting Verified': emp.reportingVerified ? 'Yes' : 'No',
    'Sponsor Code Used': emp.referralCodeUsed || '',
    Department: emp.department,
    'Joining Date': emp.joiningDate,
    'Personal Sales Count': emp.personalSalesCount,
    'Personal Sales Volume (INR)': emp.personalSalesVolume,
    'Revenue Contribution (INR)': emp.revenueContribution,
    'Business Dev Count': emp.businessDevCount,
    'Performance Score (%)': emp.performanceScore,
    'Customer Satisfaction (%)': emp.customerSatisfactionScore,
    'Compliance Cleared': emp.complianceCleared ? 'Yes' : 'No',
    'Consistency Met': emp.consistencyMet ? 'Yes' : 'No',
    'Sales Records Verified': emp.salesRecordsVerified ? 'Yes' : 'No',
  };
}

export function exportMyEmployeeExcel(employee: EmployeeRecord): void {
  const wb = XLSX.utils.book_new();
  const ws = XLSX.utils.json_to_sheet([employeeToRow(employee)]);
  XLSX.utils.book_append_sheet(wb, ws, 'My Profile');
  const safeId = (employee.username || employee.employeeId).replace(/[^a-zA-Z0-9_-]/g, '');
  XLSX.writeFile(wb, `AJA_Real_Ventures_${safeId}.xlsx`);
}

export function exportPortalDatasetExcel(dataset: PortalDataset): void {
  const wb = XLSX.utils.book_new();

  const empRows =
    dataset.employees.length > 0
      ? dataset.employees.map(employeeToRow)
      : [{ Note: 'No registered employees in Firebase yet.' }];
  XLSX.utils.book_append_sheet(wb, XLSX.utils.json_to_sheet(empRows), 'Employees');

  const refRows =
    dataset.referralCodes.length > 0
      ? dataset.referralCodes.map((r) => ({
          Code: r.code,
          Designation: r.designation,
          'Reporting Manager ID': r.reportingManagerId || '',
          'Used Count': r.usedCount,
          'Max Uses': r.maxUses,
          Active: r.active ? 'Yes' : 'No',
          Note: r.note,
          'Last Used By': r.lastUsedBy || '',
          'Created By': r.createdBy,
          'Created At': r.createdAt,
        }))
      : [{ Note: 'No referral codes created yet.' }];
  XLSX.utils.book_append_sheet(wb, XLSX.utils.json_to_sheet(refRows), 'Referral Codes');

  const salesRows =
    dataset.sales.length > 0
      ? dataset.sales.map((s) => ({
          'Sale ID': s.id,
          Reference: s.referenceNo,
          Property: s.propertyTitle,
          Category: s.propertyCategory,
          Area: s.plotAreaLabel,
          'Sale Price (INR)': s.salePrice,
          'Commission Base (INR)': s.commissionBase,
          'Seller ID': s.sellerEmployeeId,
          'Seller Name': s.sellerName,
          Stage: s.stage,
          'Sale Date': s.saleDate,
          'Commission Generated': s.commissionGenerated ? 'Yes' : 'No',
        }))
      : [{ Note: 'No sales records yet.' }];
  XLSX.utils.book_append_sheet(wb, XLSX.utils.json_to_sheet(salesRows), 'Sales');

  const allocRows =
    dataset.allocations.length > 0
      ? dataset.allocations.map((a) => ({
          'Sale Ref': a.saleReference,
          Designation: a.designation,
          'Individual %': a.individualPct,
          'Amount (INR)': a.amount,
          'Employee ID': a.employeeId || 'VACANT',
          'Employee Name': a.employeeName || 'VACANT',
          Status: a.status,
          'Payment Ref': a.paymentRef || '',
          'Paid At': a.paidAt || '',
        }))
      : [{ Note: 'No commission allocations yet.' }];
  XLSX.utils.book_append_sheet(wb, XLSX.utils.json_to_sheet(allocRows), 'Commissions');

  const appRows =
    dataset.applications.length > 0
      ? dataset.applications.map((p) => ({
          'Application ID': p.id,
          'Employee ID': p.employeeId,
          Name: p.employeeName,
          From: p.fromDesignation,
          To: p.toDesignation,
          'Direct Eligible': p.directEligibleCount,
          'Required Direct': p.requiredDirectCount,
          'Performance Score': p.performanceScore,
          Status: p.status,
          'Submitted At': p.submittedAt,
          'Certificate No': p.certificateNo || '',
        }))
      : [{ Note: 'No promotion applications yet.' }];
  XLSX.utils.book_append_sheet(wb, XLSX.utils.json_to_sheet(appRows), 'Promotions');

  const dateStamp = new Date().toISOString().slice(0, 10);
  XLSX.writeFile(wb, `AJA_Real_Ventures_Records_${dateStamp}.xlsx`);
}
