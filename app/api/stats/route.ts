import { NextRequest, NextResponse } from 'next/server';
import pool from '@/lib/db';
import { RowDataPacket } from 'mysql2';

export async function GET() {
  try {
    const [patientsResult] = await pool.query<RowDataPacket[]>(
      'SELECT COUNT(*) AS count FROM PATIENT'
    );

    const [appointmentsResult] = await pool.query<RowDataPacket[]>(
      'SELECT COUNT(*) AS count FROM APPOINTMENT'
    );

    const [todayResult] = await pool.query<RowDataPacket[]>(
      'SELECT COUNT(*) AS count FROM APPOINTMENT WHERE date = CURDATE()'
    );

    const [revenueResult] = await pool.query<RowDataPacket[]>(
      "SELECT IFNULL(SUM(cost), 0) AS total FROM APPOINTMENT WHERE status = 'completed'"
    );

    return NextResponse.json({
      totalPatients: patientsResult[0].count,
      totalAppointments: appointmentsResult[0].count,
      todayAppointments: todayResult[0].count,
      totalRevenue: revenueResult[0].total,
    });
  } catch (error) {
    console.error('Error fetching stats:', error);
    return NextResponse.json(
      { error: 'INTERNAL_ERROR', message: 'Failed to fetch dashboard stats' },
      { status: 500 }
    );
  }
}
