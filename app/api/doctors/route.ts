import { NextRequest, NextResponse } from 'next/server';
import pool from '@/lib/db';
import { RowDataPacket } from 'mysql2';

export async function GET() {
  try {
    const [rows] = await pool.query<RowDataPacket[]>(
      `SELECT d.*, dep.name AS department_name
       FROM DOCTOR d
       INNER JOIN DEPARTMENT dep ON d.department_id = dep.department_id
       ORDER BY d.doctor_id`
    );
    return NextResponse.json(rows);
  } catch (error) {
    console.error('Error fetching doctors:', error);
    return NextResponse.json(
      { error: 'INTERNAL_ERROR', message: 'Failed to fetch doctors' },
      { status: 500 }
    );
  }
}
