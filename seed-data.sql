-- ============================================================
-- WMS Seed Data Script
-- Realistic Indian sample data for evaluation
-- ============================================================

-- ============================================================
-- 1. ROLES
-- ============================================================
SET IDENTITY_INSERT Roles ON;

INSERT INTO Roles (RoleId, RoleName, Description)
VALUES
(1, 'Admin',    'System Administrator'),
(2, 'Manager',  'Manager Role'),
(3, 'Employee', 'Employee Role');

SET IDENTITY_INSERT Roles OFF;

-- ============================================================
-- 2. DEPARTMENTS
-- ============================================================
SET IDENTITY_INSERT Departments ON;

INSERT INTO Departments (DepartmentId, DepartmentName, Description, CreatedOn)
VALUES
(1, 'Human Resources',        'Manages employee relations and policies',     '2024-01-01T00:00:00'),
(2, 'Information Technology', 'Handles software, infrastructure and support','2024-01-01T00:00:00'),
(3, 'Finance',                'Manages accounts, budgets and payroll',       '2024-01-01T00:00:00');

SET IDENTITY_INSERT Departments OFF;

-- ============================================================
-- 3. EMPLOYEES
-- ============================================================
SET IDENTITY_INSERT Employees ON;

INSERT INTO Employees (EmployeeId, FirstName, LastName, Email, PhoneNumber, Gender, DOB, DOJ, DepartmentId, RoleId, Status, CreatedOn)
VALUES
(1, 'Rahul', 'Sharma',  'rahul.sharma@wms.com',   '9876543210', 'M', '1990-05-15T00:00:00', '2024-01-10T00:00:00', 2, 3, 'Active', GETDATE()),
(2, 'Priya', 'Verma',   'priya.verma@wms.com',    '9876543211', 'F', '1988-08-22T00:00:00', '2023-06-15T00:00:00', 1, 2, 'Active', GETDATE()),
(3, 'Amit',  'Patel',   'amit.patel@wms.com',     '9876543212', 'M', '1992-11-03T00:00:00', '2024-03-01T00:00:00', 2, 3, 'Active', GETDATE()),
(4, 'Sneha', 'Iyer',    'sneha.iyer@wms.com',     '9876543213', 'F', '1995-02-14T00:00:00', '2024-07-20T00:00:00', 3, 3, 'Active', GETDATE()),
(5, 'Arjun', 'Reddy',   'arjun.reddy@wms.com',    '9876543214', 'M', '1985-09-30T00:00:00', '2023-01-05T00:00:00', 2, 2, 'Active', GETDATE());

SET IDENTITY_INSERT Employees OFF;

-- ============================================================
-- 4. PROJECTS
-- ============================================================
SET IDENTITY_INSERT Projects ON;

INSERT INTO Projects (ProjectId, ProjectName, ClientId, StartDate, EndDate, Status)
VALUES
(1, 'Payroll Management System',  NULL, '2025-01-15T00:00:00', '2025-06-30T00:00:00', 'Active'),
(2, 'Employee Portal Development', NULL, '2025-02-01T00:00:00', '2025-08-15T00:00:00', 'Active'),
(3, 'Attendance Tracking System',  NULL, '2025-03-01T00:00:00', NULL,                 'Active');

SET IDENTITY_INSERT Projects OFF;

-- ============================================================
-- 5. EMPLOYEE PROJECT ALLOCATIONS
-- ============================================================
SET IDENTITY_INSERT EmployeeProjectAllocations ON;

INSERT INTO EmployeeProjectAllocations (AllocationId, EmpId, ProjectId, AssignedOn, CreateDate, CreatedBy, Status)
VALUES
(1, 1, 1, '2025-01-15T00:00:00', GETDATE(), 'Admin', 1),
(2, 2, 1, '2025-01-20T00:00:00', GETDATE(), 'Admin', 1),
(3, 3, 2, '2025-02-01T00:00:00', GETDATE(), 'Admin', 1),
(4, 4, 2, '2025-02-05T00:00:00', GETDATE(), 'Admin', 1),
(5, 5, 3, '2025-03-01T00:00:00', GETDATE(), 'Admin', 1),
(6, 1, 3, '2025-03-01T00:00:00', GETDATE(), 'Admin', 1);

SET IDENTITY_INSERT EmployeeProjectAllocations OFF;

-- ============================================================
-- 6. LEAVES
-- ============================================================
SET IDENTITY_INSERT Leaves ON;

INSERT INTO Leaves (LeaveId, EmpId, LeaveType, Reason, FromDate, ToDate, Status, AppliedOn, ApprovedBy, ApprovedOn)
VALUES
(1, 1, 'Sick',     'Recovering from viral fever',              '2025-04-10T00:00:00', '2025-04-11T00:00:00', 'Approved', '2025-04-01T00:00:00', 5, '2025-04-02T00:00:00'),
(2, 2, 'Vacation', 'Family wedding in Pune',                   '2025-05-01T00:00:00', '2025-05-05T00:00:00', 'Approved', '2025-04-15T00:00:00', 5, '2025-04-16T00:00:00'),
(3, 3, 'Personal', 'Personal errand',                          '2025-06-01T00:00:00', '2025-06-01T00:00:00', 'Pending',  '2025-05-20T00:00:00', NULL, NULL),
(4, 4, 'Sick',     'Doctor appointment',                       '2025-06-15T00:00:00', '2025-06-15T00:00:00', 'Rejected', '2025-06-10T00:00:00', 5, '2025-06-11T00:00:00'),
(5, 5, 'Vacation', 'Annual leave with family',                 '2025-07-01T00:00:00', '2025-07-10T00:00:00', 'Pending',  '2025-06-01T00:00:00', NULL, NULL);

SET IDENTITY_INSERT Leaves OFF;

-- ============================================================
-- 7. ATTENDANCE
-- ============================================================
SET IDENTITY_INSERT Attendances ON;

INSERT INTO Attendances (AttendanceId, EmpId, CheckIn, CheckOut, TotalHours, WorkMode, AttendanceDate)
VALUES
(1, 1, '2025-05-26T09:00:00', '2025-05-26T18:00:00', 9.0, 'Office', '2025-05-26T00:00:00'),
(2, 2, '2025-05-26T09:15:00', '2025-05-26T18:15:00', 9.0, 'Office', '2025-05-26T00:00:00'),
(3, 3, '2025-05-26T09:30:00', '2025-05-26T18:30:00', 9.0, 'Remote', '2025-05-26T00:00:00'),
(4, 4, '2025-05-26T09:00:00', '2025-05-26T17:45:00', 8.8, 'Office', '2025-05-26T00:00:00'),
(5, 5, '2025-05-26T08:45:00', '2025-05-26T17:45:00', 9.0, 'Office', '2025-05-26T00:00:00'),

(6, 1, '2025-05-27T09:05:00', '2025-05-27T18:05:00', 9.0, 'Remote', '2025-05-27T00:00:00'),
(7, 2, '2025-05-27T09:20:00', '2025-05-27T18:20:00', 9.0, 'Office', '2025-05-27T00:00:00'),
(8, 3, '2025-05-27T09:00:00', '2025-05-27T18:00:00', 9.0, 'Office', '2025-05-27T00:00:00'),
(9, 4, '2025-05-27T09:10:00', '2025-05-27T17:50:00', 8.7, 'Remote', '2025-05-27T00:00:00'),
(10,5, '2025-05-27T08:30:00', '2025-05-27T17:30:00', 9.0, 'Office', '2025-05-27T00:00:00');

SET IDENTITY_INSERT Attendances OFF;

-- ============================================================
-- 8. USER LOGINS
-- ============================================================
SET IDENTITY_INSERT UserLogins ON;

INSERT INTO UserLogins (UserId, Username, PasswordHash, RoleId, LastLogin)
VALUES
(1, 'admin', '$2a$11$ozvnlU6GWyd2Pn4SVhuUl.vMJvqX4/0NGsnUvp6/JY4zZzIwT9KWm', 1, NULL);

SET IDENTITY_INSERT UserLogins OFF;
