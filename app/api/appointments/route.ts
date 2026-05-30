import { NextRequest, NextResponse } from 'next/server';
import pool from '@/lib/db';
import { RowDataPacket, ResultSetHeader } from 'mysql2';

export async function GET() {
  try {
    const [rows] = await pool.query<RowDataPacket[]>(
      `SELECT a.*, p.name AS patient_name, doc.name AS doctor_name
       FROM APPOINTMENT a
       INNER JOIN PATIENT p ON a.patient_id = p.patient_id
       INNER JOIN DOCTOR doc ON a.doctor_id = doc.doctor_id
       ORDER BY a.date DESC, a.start_time DESC`
    );
    return NextResponse.json(rows);
  } catch (error) {
    console.error('Error fetching appointments:', error);
    return NextResponse.json(
      { error: 'INTERNAL_ERROR', message: 'Failed to fetch appointments' },
      { status: 500 }
    );
  }
}

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { date, start_time, end_time, cost, status, patient_diagnosis, patient_id, doctor_id } = body;

    if (!date || !start_time || !end_time || cost === undefined || !patient_id || !doctor_id) {
      return NextResponse.json(
        { error: 'VALIDATION_ERROR', message: 'date, start_time, end_time, cost, patient_id, and doctor_id are required.' },
        { status: 400 }
      );
    }

    const [result] = await pool.query<ResultSetHeader>(
      `INSERT INTO APPOINTMENT (date, start_time, end_time, cost, status, patient_diagnosis, patient_id, doctor_id)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?)`,
      [date, start_time, end_time, cost, status || 'scheduled', patient_diagnosis || null, patient_id, doctor_id]
    );

    const [newAppointment] = await pool.query<RowDataPacket[]>(
      `SELECT a.*, p.name AS patient_name, doc.name AS doctor_name
       FROM APPOINTMENT a
       INNER JOIN PATIENT p ON a.patient_id = p.patient_id
       INNER JOIN DOCTOR doc ON a.doctor_id = doc.doctor_id
       WHERE a.appointment_id = ?`,
      [result.insertId]
    );

    return NextResponse.json(newAppointment[0], { status: 201 });
  } catch (error: unknown) {
    const err = error as { errno?: number; message?: string };
    if (err.errno === 1644) {
      return NextResponse.json(
        { error: 'OVERLAP', message: err.message || 'Doctor already has an overlapping appointment at this time.' },
        { status: 400 }
      );
    }
    console.error('Error creating appointment:', error);
    return NextResponse.json(
      { error: 'INTERNAL_ERROR', message: 'Failed to create appointment' },
      { status: 500 }
    );
  }
}
