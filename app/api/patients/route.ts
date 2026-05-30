import { NextRequest, NextResponse } from 'next/server';
import pool from '@/lib/db';
import { RowDataPacket, ResultSetHeader } from 'mysql2';

export async function GET() {
  try {
    const [rows] = await pool.query<RowDataPacket[]>(
      'SELECT * FROM PATIENT ORDER BY patient_id DESC'
    );
    return NextResponse.json(rows);
  } catch (error) {
    console.error('Error fetching patients:', error);
    return NextResponse.json(
      { error: 'INTERNAL_ERROR', message: 'Failed to fetch patients' },
      { status: 500 }
    );
  }
}

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { name, phone_number, address, birth_date, job } = body;

    if (!name || !phone_number || !birth_date) {
      return NextResponse.json(
        { error: 'VALIDATION_ERROR', message: 'Name, phone_number, and birth_date are required.' },
        { status: 400 }
      );
    }

    const [result] = await pool.query<ResultSetHeader>(
      'INSERT INTO PATIENT (name, phone_number, address, birth_date, job) VALUES (?, ?, ?, ?, ?)',
      [name, phone_number, address || null, birth_date, job || null]
    );

    const [newPatient] = await pool.query<RowDataPacket[]>(
      'SELECT * FROM PATIENT WHERE patient_id = ?',
      [result.insertId]
    );

    return NextResponse.json(newPatient[0], { status: 201 });
  } catch (error: unknown) {
    const err = error as { errno?: number; message?: string };
    if (err.errno === 1062) {
      return NextResponse.json(
        { error: 'DUPLICATE', message: 'A patient with this phone number already exists.' },
        { status: 409 }
      );
    }
    console.error('Error creating patient:', error);
    return NextResponse.json(
      { error: 'INTERNAL_ERROR', message: 'Failed to create patient' },
      { status: 500 }
    );
  }
}
