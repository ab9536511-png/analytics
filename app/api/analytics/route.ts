import { NextRequest, NextResponse } from 'next/server';
import pool from '@/lib/db';
import { RowDataPacket } from 'mysql2';

export async function GET() {
  try {
    const [fattyLiverPatients] = await pool.query<RowDataPacket[]>(
      `SELECT DISTINCT p.name AS patient_name
       FROM PATIENT p
       INNER JOIN APPOINTMENT a ON p.patient_id = a.patient_id
       WHERE a.patient_diagnosis LIKE '%Fatty Liver%'
         AND a.date >= DATE_SUB(CURDATE(), INTERVAL 1 YEAR)`
    );

    const [cardiologyClinics] = await pool.query<RowDataPacket[]>(
      `SELECT c.address AS clinic_address
       FROM CLINIC c
       INNER JOIN DEPARTMENT dep ON c.department_id = dep.department_id
       WHERE dep.name = 'Cardiology'`
    );

    const [patient12527Rows] = await pool.query<RowDataPacket[]>(
      `SELECT IFNULL(SUM(a.cost), 0) AS total_paid
       FROM APPOINTMENT a
       WHERE a.patient_id = 12527
         AND a.status = 'completed'
         AND a.date >= DATE_SUB(CURDATE(), INTERVAL 3 YEAR)`
    );

    const [revenueByDepartment] = await pool.query<RowDataPacket[]>(
      `SELECT dep.name AS department_name, IFNULL(SUM(a.cost), 0) AS total_revenue
       FROM DEPARTMENT dep
       INNER JOIN DOCTOR doc ON dep.department_id = doc.department_id
       INNER JOIN APPOINTMENT a ON doc.doctor_id = a.doctor_id
       WHERE a.status = 'completed'
         AND a.date >= DATE_SUB(CURDATE(), INTERVAL 1 YEAR)
       GROUP BY dep.department_id, dep.name
       ORDER BY total_revenue DESC`
    );

    const [topDoctors] = await pool.query<RowDataPacket[]>(
      `SELECT doc.name AS doctor_name, dep.name AS department_name, COUNT(*) AS appointment_count
       FROM DOCTOR doc
       INNER JOIN DEPARTMENT dep ON doc.department_id = dep.department_id
       INNER JOIN APPOINTMENT a ON doc.doctor_id = a.doctor_id
       WHERE a.status = 'completed'
       GROUP BY doc.doctor_id, doc.name, dep.name
       ORDER BY appointment_count DESC
       LIMIT 3`
    );

    return NextResponse.json({
      fattyLiverPatients,
      cardiologyClinics,
      patient12527Total: { total_paid: patient12527Rows[0]?.total_paid ?? null },
      revenueByDepartment,
      topDoctors,
    });
  } catch (error) {
    console.error('Error fetching analytics:', error);
    return NextResponse.json(
      { error: 'INTERNAL_ERROR', message: 'Failed to fetch analytics data' },
      { status: 500 }
    );
  }
}
