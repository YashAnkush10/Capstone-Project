-- Remove duplicate attendance records keeping only the earliest per employee per day
DELETE FROM Attendances
WHERE AttendanceId NOT IN (
    SELECT MIN(AttendanceId)
    FROM Attendances
    GROUP BY EmpId, AttendanceDate
);

-- Add unique constraint to prevent future duplicates
-- Run this after deleting duplicates
-- ALTER TABLE Attendances ADD CONSTRAINT UQ_Attendances_EmpId_Date UNIQUE (EmpId, AttendanceDate);
